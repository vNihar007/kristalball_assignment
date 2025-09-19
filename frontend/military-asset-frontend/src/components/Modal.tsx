export default function Modal({ open, onClose, title, children }:{
    open: boolean; onClose: ()=>void; title: string; children: React.ReactNode;
  }) {
    if (!open) return null;
    return (
      <div style={{
        position:"fixed", inset:0, background:"rgba(0,0,0,0.35)", display:"grid", placeItems:"center", zIndex:50
      }}>
        <div style={{ background:"#fff", width:"min(560px, 92vw)", borderRadius:12, padding:16 }}>
          <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:8 }}>
            <h3 style={{ fontWeight:700 }}>{title}</h3>
            <button className="btn small" onClick={onClose}>Close</button>
          </div>
          {children}
        </div>
      </div>
    );
  }
  