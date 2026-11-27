export default function Loader({ size = 35, color = '#2563eb', speed = '0.8s', className = '' }) {
  return (
    <div
      className={`inline-flex items-center justify-center ${className}`}
      style={{
        '--uib-size': `${size}px`,
        '--uib-speed': speed,
        '--uib-color': color,
      }}
    >
      <div className="three-body">
        <div className="three-body__dot" />
        <div className="three-body__dot" />
        <div className="three-body__dot" />
      </div>
    </div>
  );
}
