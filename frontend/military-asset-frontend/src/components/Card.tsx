export default function Card({ title, value }: { title: string; value: string | number }) {
    return (
      <div className="card">
        <div className="card-title">{title}</div>
        <div className="card-value">{value}</div>
      </div>
    );
  }
  