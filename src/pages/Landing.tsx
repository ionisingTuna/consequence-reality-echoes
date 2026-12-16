import { Link } from 'react-router-dom';
import { version } from '../../package.json';
import './landing.css';

export default function Landing() {
  return (
    <div className="echo-landing">
      <header className="echo-bar"><div><span aria-hidden="true">◈</span> Consequence Reality Echoes</div><small>v{version}</small></header>
      <main className="echo-main">
        <section className="echo-hero" aria-labelledby="echo-title">
          <div>
            <p className="echo-kicker">Interactive fiction / Wilderness survival</p>
            <h1 id="echo-title">Every choice <em>leaves a trace.</em></h1>
            <p className="echo-lede">You wake up in the wilderness. Read the scene, choose your next move, and live with what happens next.</p>
            <Link className="echo-play" to="/play">Begin the story <span aria-hidden="true">→</span></Link>
            <p className="echo-hint">Text-based. Play straight in your browser.</p>
          </div>
          <figure className="echo-note">
            <svg viewBox="0 0 480 206" aria-hidden="true" preserveAspectRatio="xMidYMid slice">
              <rect width="480" height="206" fill="#b8c1aa" />
              <circle cx="327" cy="73" r="37" fill="#e9dfba" />
              <path d="M0 148L111 71l42 34 62-63 54 59 27-25 113 85 71-17v62H0Z" fill="#7d8e76" />
              <path d="M0 169l83-50 46 39 45-18 42 24 104-42 68 35 92-29v78H0Z" fill="#536752" />
              <path d="M0 180q99-42 175-1t129-13q83-33 176-5v45H0Z" fill="#354b3a" />
              <path d="M125 206q52-24 108-24t94-14q-38 21-90 24t-67 14" fill="#a4ae90" />
            </svg>
            <figcaption><span className="echo-kicker">Field journal / Entry 01</span><p>The map ends here.</p><span>Illustration</span></figcaption>
          </figure>
        </section>
        <section className="echo-guide" aria-label="How the story works">
          <div><b>01 / Read</b><p>Start with the scene in front of you.</p></div>
          <div><b>02 / Choose</b><p>Pick an action and keep an eye on your supplies.</p></div>
          <div><b>03 / Adapt</b><p>Check your condition and read the log as the story changes.</p></div>
        </section>
      </main>
    </div>
  );
}
