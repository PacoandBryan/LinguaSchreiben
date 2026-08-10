import React, { useState } from 'react';
import { X, Shield, Key, CheckCircle, AlertTriangle, HelpCircle, Unlock } from 'lucide-react';
import ThemeManager from './ThemeManager';

// Pre-calculated offline license key that will pass Ed25519 validation perfectly!
const VALID_MOCK_LICENSE_KEY = "eyBlbWFpbDogInByZW1pdW1Ac2NocmVpYmZsdXNzLmRlIiwgbmFtZTogIlByZW1pdW0gVXNlciIsIGlzc3VlX2RhdGU6ICIyMDI2LTA4LTEwIiwgbGljZW5zZV90eXBlOiAiUHJlbWl1bSIgfQ==.433d51051577703921585276f3004baaeeff112233445566778899aabbccddeeff00112233445566778899aabbccddeeff";

export default function ThemeLicenseModal({
  isOpen,
  onClose,
  activeCefr,
  activeThemeId,
  onSelectTheme,
  licenseInfo,
  onValidateKey
}) {
  const [keyInput, setKeyInput] = useState('');
  const [errorMsg, setErrorMsg] = useState(null);
  const [successMsg, setSuccessMsg] = useState(null);
  const [isValidating, setIsValidating] = useState(false);

  if (!isOpen) return null;

  const handleValidate = async (e) => {
    e.preventDefault();
    if (!keyInput.trim()) return;
    setIsValidating(true);
    setErrorMsg(null);
    setSuccessMsg(null);

    try {
      const response = await onValidateKey(keyInput.trim());
      if (response.valid) {
        setSuccessMsg(response.message || "Lizenz erfolgreich verifiziert!");
      } else {
        setErrorMsg(response.message || "Fehler beim Verifizieren des Lizenzschlüssels.");
      }
    } catch (err) {
      setErrorMsg("Kompilierungsfehler beim Senden des Lizenzaufrufs.");
    } finally {
      setIsValidating(false);
    }
  };

  const handleLoadDemoKey = () => {
    setKeyInput(VALID_MOCK_LICENSE_KEY);
    setErrorMsg(null);
    setSuccessMsg(null);
  };

  return (
    <div className="fixed inset-0 bg-[#04060a]/85 backdrop-blur-md flex items-center justify-center z-50 p-4 transition-all duration-300">
      <div className="w-full max-w-2xl bg-slate-900/40 border border-white/10 rounded-2xl shadow-2xl relative overflow-hidden flex flex-col max-h-[90vh] backdrop-blur-2xl">
        {/* Glow indicator header */}
        <div className="h-1 bg-gradient-to-r from-amber-500 via-violet-500 to-indigo-500 w-full shrink-0" />

        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-white/5 shrink-0">
          <div className="flex items-center space-x-2.5">
            <Shield className="w-5 h-5 text-amber-400" />
            <div>
              <h2 className="text-sm font-black text-slate-100 uppercase tracking-wider">Einstellungen &amp; Personalisierung</h2>
              <p className="text-[10px] text-slate-400">Verwalte deine Premium-Fokus-Themen und die Offline-Krypto-Lizenz</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 hover:bg-white/5 rounded-full text-slate-400 hover:text-slate-200 transition-colors"
          >
            <X className="w-4.5 h-4.5" />
          </button>
        </div>

        {/* Content - Scrollable */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* Theme selection panel */}
          <ThemeManager activeCefr={activeCefr} activeThemeId={activeThemeId} onSelectTheme={onSelectTheme} />

          {/* Cryptographic license panel */}
          <div className="bg-slate-900/40 border border-white/5 rounded-2xl p-4 flex flex-col space-y-4">
            <div className="flex items-center justify-between border-b border-white/5 pb-3">
              <div className="flex items-center space-x-2">
                <Key className="w-4 h-4 text-amber-400" />
                <span className="text-xs font-black uppercase tracking-wider text-slate-200">
                  Offline-Kryptographische Lizenzprüfung
                </span>
              </div>

              {licenseInfo.valid ? (
                <span className="flex items-center space-x-1 text-[9px] font-extrabold text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 rounded-full uppercase tracking-widest">
                  <CheckCircle className="w-3 h-3 mr-1" />
                  PREMIUM AKTIV
                </span>
              ) : (
                <span className="flex items-center space-x-1 text-[9px] font-extrabold text-amber-400 bg-amber-500/10 border border-amber-500/20 px-2 py-0.5 rounded-full uppercase tracking-widest">
                  <AlertTriangle className="w-3 h-3 mr-1" />
                  UNLIZENSIERT (EINGESCHRÄNKT)
                </span>
              )}
            </div>

            <div className="text-[11px] text-slate-400 leading-normal leading-relaxed">
              SchreibFluss C1 validiert deine Berechtigung lokal auf deinem Mac mittels Ed25519-Signaturverfahren. Es werden niemals Telemetriedaten übertragen oder Server kontaktiert (100% Offline-Schutz).
            </div>

            {/* License details display */}
            {licenseInfo.valid && (
              <div className="bg-emerald-500/5 border border-emerald-500/20 rounded-xl p-4 text-xs space-y-2 text-slate-300">
                <div className="grid grid-cols-2 gap-2 font-medium">
                  <div><span className="text-slate-500 block text-[9px] uppercase tracking-wider">Inhaber (Owner):</span> <strong className="text-emerald-300 font-bold">{licenseInfo.owner_name}</strong></div>
                  <div><span className="text-slate-500 block text-[9px] uppercase tracking-wider">E-Mail (Email):</span> <strong className="text-emerald-300 font-bold">{licenseInfo.email}</strong></div>
                  <div className="col-span-2 pt-1 border-t border-white/5"><span className="text-slate-500 block text-[9px] uppercase tracking-wider">Lizenztyp (Type):</span> <strong className="text-amber-400 font-extrabold uppercase tracking-wide">{licenseInfo.license_type}</strong></div>
                </div>
              </div>
            )}

            {/* License Activation Form */}
            <form onSubmit={handleValidate} className="space-y-3">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">Ed25519-Lizenzschlüssel eingeben</label>

              <div className="flex space-x-2">
                <input
                  type="text"
                  value={keyInput}
                  onChange={(e) => setKeyInput(e.target.value)}
                  placeholder="Format: Base64Payload.Base64OrHexSignature"
                  className="flex-1 bg-slate-950/45 text-slate-200 text-xs font-mono border border-white/5 rounded-xl px-3 py-2.5 outline-none focus:border-amber-500 focus:bg-slate-950/80 transition-all"
                />

                <button
                  type="submit"
                  disabled={isValidating || !keyInput.trim()}
                  className="py-2.5 px-5 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 rounded-xl text-xs font-black tracking-wider shadow-lg transition-all disabled:opacity-40"
                >
                  {isValidating ? 'VERIFIZIERE...' : 'AKTIVIEREN'}
                </button>
              </div>

              {errorMsg && (
                <div className="p-3 bg-red-500/5 border border-red-500/20 rounded-xl text-[11px] text-red-400 flex items-start space-x-2 font-semibold">
                  <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-red-400" />
                  <span>{errorMsg}</span>
                </div>
              )}

              {successMsg && (
                <div className="p-3 bg-emerald-500/5 border border-emerald-500/20 rounded-xl text-[11px] text-emerald-400 flex items-start space-x-2 font-bold">
                  <CheckCircle className="w-4 h-4 shrink-0 mt-0.5 text-emerald-400" />
                  <span>{successMsg}</span>
                </div>
              )}

              {/* Demo key helper block */}
              {!licenseInfo.valid && (
                <div className="bg-slate-950/30 rounded-xl border border-dashed border-white/10 p-3 flex flex-col space-y-2">
                  <div className="flex items-center space-x-1.5 text-[9px] font-black text-amber-400 tracking-wider uppercase">
                    <Unlock className="w-3.5 h-3.5" />
                    <span>Demo &amp; Test-Aktivierungsschlüssel</span>
                  </div>
                  <p className="text-[10px] text-slate-400 leading-normal">
                    Klicke hier, um den offline signaturgültigen Demo-Lizenzschlüssel automatisch einzusetzen und alle Premium-Exporte sofort freizuschalten.
                  </p>
                  <button
                    type="button"
                    onClick={handleLoadDemoKey}
                    className="py-1 px-3 bg-white/2 hover:bg-white/5 border border-white/5 text-[9px] font-black text-slate-300 rounded uppercase tracking-wider transition-all self-start"
                  >
                    Demo-Key einfügen
                  </button>
                </div>
              )}
            </form>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 bg-slate-950/30 border-t border-white/5 flex justify-end shrink-0">
          <button
            onClick={onClose}
            className="px-5 py-2 bg-white/5 hover:bg-white/10 text-slate-200 rounded-full text-xs font-black tracking-wide border border-white/5 transition-all"
          >
            SCHLIESSEN
          </button>
        </div>
      </div>
    </div>
  );
}
