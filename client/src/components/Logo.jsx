export default function Logo({ size = 'sm', stacked = false }) {
  return (
    <div className={`logo ${size} ${stacked ? 'stacked' : ''}`}>
      <span className="logo-mark">
        Q<i />
      </span>
      <span className="logo-text">QuizMaster</span>
    </div>
  );
}
