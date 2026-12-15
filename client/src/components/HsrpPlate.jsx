export default function HsrpPlate({ plateNumber, vehicleType }) {
  const isEv = vehicleType === 'EV';
  return (
    <span className={`hsrp-plate ${isEv ? 'ev' : ''}`}>
      <span className="hsrp-ind">IND</span>
      <span>{plateNumber || 'TN 00 XX 0000'}</span>
    </span>
  );
}
