/* Si una pantalla de React falla, se muestra este aviso en su lugar (sin detalles internos) y el resto de la
   app sigue funcionando. */
import { Component } from 'react';
import { FRIENDLY_ERROR } from './errors.js';

export default class ErrorBoundary extends Component {
  constructor(props) { super(props); this.state = { failed: false }; }
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidCatch(err) { if (import.meta.env.DEV) console.error(err); } /* eslint-disable-line no-console */
  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <div className="err-box" role="alert">
        <b>No pudimos mostrar esta sección</b>
        <p>{FRIENDLY_ERROR}</p>
        <button type="button" className="btn sec sm" onClick={() => location.reload()}>Recargar</button>
      </div>
    );
  }
}
