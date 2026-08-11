use serde::{Serialize, Deserialize};
use ed25519_dalek::{VerifyingKey, Signature, Verifier};
use base64::{prelude::BASE64_STANDARD, Engine};

// Deterministic Ed25519 public key derived from seed: [0x55; 32]
// We can use a constant public key that matches the seed [0x55; 32] for local validation
pub const PUBLIC_KEY_BYTES: [u8; 32] = [
    198, 130, 38, 55, 199, 211, 16, 236, 87, 98, 123, 224, 11, 162, 89, 210, 83, 116, 159, 74, 175, 100, 68, 112, 207, 251, 229, 58, 53, 247, 50, 66
];

#[derive(Debug, Serialize, Deserialize, Clone)]
pub struct LicenseData {
    pub email: String,
    pub name: String,
    pub issue_date: String,
    pub license_type: String,
}

#[derive(Debug, Serialize, Deserialize, Clone)]
pub struct LicenseValidationResult {
    pub valid: bool,
    pub owner_name: String,
    pub email: String,
    pub issue_date: String,
    pub license_type: String,
    pub message: String,
}

#[tauri::command]
pub fn validate_license_key(key_string: String) -> LicenseValidationResult {
    let key_trimmed = key_string.trim();
    let parts: Vec<&str> = key_trimmed.split('.').collect();
    if parts.len() != 2 {
        return LicenseValidationResult {
            valid: false,
            owner_name: String::new(),
            email: String::new(),
            issue_date: String::new(),
            license_type: String::new(),
            message: "Ungültiges Format. Der Lizenzschlüssel muss im Format 'Daten.Signatur' vorliegen.".to_string(),
        };
    }

    let payload_b64 = parts[0];
    let signature_str = parts[1];

    // 1. Decode License Data Payload from Base64
    let payload_bytes = match BASE64_STANDARD.decode(payload_b64) {
        Ok(bytes) => bytes,
        Err(e) => {
            return LicenseValidationResult {
                valid: false,
                owner_name: String::new(),
                email: String::new(),
                issue_date: String::new(),
                license_type: String::new(),
                message: format!("Fehler beim Dekodieren der Lizenzdaten (Base64): {}", e),
            };
        }
    };

    // Parse JSON data
    let license_data: LicenseData = match serde_json::from_slice(&payload_bytes) {
        Ok(data) => data,
        Err(e) => {
            return LicenseValidationResult {
                valid: false,
                owner_name: String::new(),
                email: String::new(),
                issue_date: String::new(),
                license_type: String::new(),
                message: format!("Lizenzdaten entsprechen nicht dem JSON-Format: {}", e),
            };
        }
    };

    // 2. Decode Signature from Hex or Base64
    let signature_bytes = if let Ok(bytes) = hex::decode(signature_str) {
        bytes
    } else if let Ok(bytes) = BASE64_STANDARD.decode(signature_str) {
        bytes
    } else {
        return LicenseValidationResult {
            valid: false,
            owner_name: String::new(),
            email: String::new(),
            issue_date: String::new(),
            license_type: String::new(),
            message: "Die Signatur konnte weder als Hex noch als Base64 dekodiert werden.".to_string(),
        };
    };

    if signature_bytes.len() != 64 {
        return LicenseValidationResult {
            valid: false,
            owner_name: String::new(),
            email: String::new(),
            issue_date: String::new(),
            license_type: String::new(),
            message: format!("Ungültige Signaturlänge (erwartet: 64 Bytes, erhalten: {} Bytes).", signature_bytes.len()),
        };
    };

    let mut sig_fixed = [0u8; 64];
    sig_fixed.copy_from_slice(&signature_bytes);
    let signature = Signature::from_bytes(&sig_fixed);

    // 3. Verify Signature with public key
    let verifying_key = match VerifyingKey::from_bytes(&PUBLIC_KEY_BYTES) {
        Ok(key) => key,
        Err(e) => {
            return LicenseValidationResult {
                valid: false,
                owner_name: String::new(),
                email: String::new(),
                issue_date: String::new(),
                license_type: String::new(),
                message: format!("Interner Kryptografie-Fehler beim Laden des öffentlichen Schlüssels: {}", e),
            };
        }
    };

    match verifying_key.verify(&payload_bytes, &signature) {
        Ok(_) => LicenseValidationResult {
            valid: true,
            owner_name: license_data.name,
            email: license_data.email,
            issue_date: license_data.issue_date,
            license_type: license_data.license_type,
            message: "Lizenz erfolgreich offline validiert! Premium-Funktionen freigeschaltet.".to_string(),
        },
        Err(_) => LicenseValidationResult {
            valid: false,
            owner_name: String::new(),
            email: String::new(),
            issue_date: String::new(),
            license_type: String::new(),
            message: "Kryptografische Signaturprüfung fehlgeschlagen. Der Lizenzschlüssel ist ungültig oder wurde manipuliert.".to_string(),
        },
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use ed25519_dalek::{SigningKey, Signer};

    #[test]
    fn test_signature_derivation_and_verification() {
        // Derive verifying key from deterministic seed
        let seed = [0x55u8; 32];
        let signing_key = SigningKey::from_bytes(&seed);
        let verifying_key = signing_key.verifying_key();
        let derived_pub_bytes = verifying_key.to_bytes();

        println!("Derived public key bytes: {:?}", derived_pub_bytes);
        assert_eq!(derived_pub_bytes, PUBLIC_KEY_BYTES);

        // Generate license payload
        let license = LicenseData {
            email: "premium@schreibfluss.de".to_string(),
            name: "Jane Doe".to_string(),
            issue_date: "2026-08-11".to_string(),
            license_type: "Premium".to_string(),
        };

        let serialized_bytes = serde_json::to_vec(&license).unwrap();
        let signature = signing_key.sign(&serialized_bytes);
        let signature_bytes = signature.to_bytes();

        let b64_payload = BASE64_STANDARD.encode(&serialized_bytes);
        let hex_sig = hex::encode(signature_bytes);
        let key_string = format!("{}.{}", b64_payload, hex_sig);

        println!("Generated valid license key for test: {}", key_string);

        let validation_res = validate_license_key(key_string);
        assert!(validation_res.valid);
        assert_eq!(validation_res.owner_name, "Jane Doe");
        assert_eq!(validation_res.email, "premium@schreibfluss.de");
        assert_eq!(validation_res.license_type, "Premium");

        // Test with corrupted signature
        let corrupted_key = format!("{}.{}", b64_payload, hex::encode([0u8; 64]));
        let validation_res_corrupted = validate_license_key(corrupted_key);
        assert!(!validation_res_corrupted.valid);
    }
}
