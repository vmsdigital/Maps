import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';

// Demo Key Quota Defense (Tier 1) + Runtime Diagnostics for Maps 3D
(window as unknown as {gm_authFailure?: () => void}).gm_authFailure = () => {
  window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
  window.dispatchEvent(
    new CustomEvent('gmp-runtime-error', {
      detail: {
        code: 'AUTH_FAILURE',
        message:
          'Falha de autenticação da chave Google Maps (gm_authFailure). Verifique se a Demo Key está ativa ou se houve restrição/cota excedida.',
      },
    })
  );
};

const origError = console.error;
console.error = (...args: unknown[]) => {
  origError.apply(console, args);
  const msg = args.map((a) => String(a)).join(' ');
  if (msg.includes('OverQuotaMapError') || msg.includes('QuotaExceededError')) {
    window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
  }
  if (
    msg.includes('ApiNotActivatedMapError') ||
    msg.includes('BillingNotEnabledMapError') ||
    msg.includes('RefererNotAllowedMapError') ||
    msg.includes('InvalidKeyMapError') ||
    msg.includes('WebGL2 is not available') ||
    msg.includes('maps3d')
  ) {
    window.dispatchEvent(
      new CustomEvent('gmp-runtime-error', {
        detail: {
          code: 'CONSOLE_MAPS_ERROR',
          message: msg,
        },
      })
    );
  }
};

createRoot(document.getElementById('root')!).render(<App />);
