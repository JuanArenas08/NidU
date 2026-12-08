/* «Más detalles» (v24): costo, seguridad, servicios, cómo llegar y opiniones en el Accordion de coss ui.
   Cada título ya dice lo importante (total del mes, nivel de seguridad, minutos, nota), así no hay que abrirlo
   para decidir. El contenido se monta al abrirse (el mapa de la ruta se mide bien y la página carga más liviana). */
import { G } from '../../legacy.js';
import { Accordion, AccordionItem, AccordionPanel, AccordionTrigger } from '../../kit/coss/Accordion.jsx';
import '../../kit/kit.css';
import { CostBlock, SafetyBlock, ServicesBlock, RouteBlock, ReviewsBlock } from './blocks.jsx';

function Head({ title, children }) {
  return <span className="dacc-h"><span className="dacc-t">{title}</span><span className="dacc-s">{children}</span></span>;
}

export default function Details({ l, d, open, setOpen }) {
  const c = G.cost(l), sf = G.safety(l.zone), zs = G.zoneStudent(l.zone), rt = G.rating(l);
  const k = zs.avg != null ? zs.k : sf.k;
  const items = [
    ['costo', 'Costo real al mes', <><b>${c.tot}/mes</b> estimado</>, () => <CostBlock l={l} d={d} />],
    ['d-seguridad', 'Seguridad de la zona', <span className={`badge ${k}`}>{zs.avg != null ? zs.lab : sf.lab}</span>, () => <SafetyBlock l={l} />],
    ['d-servicios', 'Servicios y condiciones', <>{l.sv.length} de {Object.keys(G.SVC).length} incluidos</>, () => <ServicesBlock l={l} />],
    ['rutas', `Cómo llegar a ${G.UNIS[G.S.uni].n}`, <><b>{G.busMin(d)} min</b> {d < 0.9 ? 'caminando' : 'en bus'}</>, () => <RouteBlock l={l} />],
    ['d-opiniones', 'Opiniones de estudiantes', rt ? <><b>{rt.avg}</b> / 5 · {rt.n}</> : 'Sin opiniones', () => <ReviewsBlock l={l} />],
  ];
  return (
    <section className="dmore" aria-labelledby="dmore-h">
      <h2 id="dmore-h" className="dmore-h">Más detalles</h2>
      <Accordion className="dacc" multiple value={open} onValueChange={setOpen}>
        {items.map(([id, title, sum, body]) => (
          <AccordionItem key={id} value={id} id={id} className="dacc-item">
            <AccordionTrigger><Head title={title}>{sum}</Head></AccordionTrigger>
            <AccordionPanel>{open.includes(id) ? body() : null}</AccordionPanel>
          </AccordionItem>
        ))}
      </Accordion>
    </section>
  );
}
