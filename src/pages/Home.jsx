import React, { useEffect } from "react";
import { Link, useLocation } from "react-router-dom";

export default function Home() {
  const { hash } = useLocation();

  useEffect(() => {
    if (hash === "#departments") {
      const el = document.getElementById("departments");
      if (el) el.scrollIntoView({ behavior: "smooth" });
    }
  }, [hash]);

  return (
    <>
      <div className="ticker">
        <span>● OFFICE STATUS: RECRUITING</span>
        <span>INTERNAL DOCUMENT / BSS-001</span>
      </div>

      <main>
        <section className="hero">
          <div>
            <div className="eyebrow">
              <span className="dot" />
              THE BULL SHEET CORPORATION
            </div>

            <h1>
              Less bullshit.
              <br />
              More <em>bull sheets.</em>
            </h1>

            <p className="desc">
              A society of bulls with questionable qualifications and unlimited
              bullish energy. Welcome to the office.
            </p>

            <Link className="cta" to="/wl/">
              Apply for employment <span>↗</span>
            </Link>

            <div className="small">NO EXPERIENCE REQUIRED. FREE MINT.</div>
          </div>

          <div className="window">
            <div className="windowbar">
              <span className="light" />
              <span className="light" />
              <span className="light" />
              <span style={{ marginLeft: "auto" }}>BULL_SHEET_001.xlsx</span>
            </div>

            <div className="windowbody">
              <div className="docname">▤ Employee Registry</div>
              <div className="toolbar">File　 Edit　 View　 Insert　 Format</div>

              <table aria-label="Fictional employee registry">
                <thead>
                  <tr>
                    <th />
                    <th>A</th>
                    <th>B</th>
                    <th>C</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <th>1</th>
                    <td>
                      <b>POSITION</b>
                    </td>
                    <td>
                      <b>STATUS</b>
                    </td>
                    <td>
                      <b>PAY</b>
                    </td>
                  </tr>
                  <tr>
                    <th>2</th>
                    <td>CEO</td>
                    <td>Busy</td>
                    <td>0.00</td>
                  </tr>
                  <tr>
                    <th>3</th>
                    <td>Intern</td>
                    <td>Lost</td>
                    <td>0.00</td>
                  </tr>
                  <tr>
                    <th>4</th>
                    <td>Trader</td>
                    <td>Bullish</td>
                    <td>0.00</td>
                  </tr>
                  <tr>
                    <th>5</th>
                    <td>You?</td>
                    <td className="activecell">HIRING</td>
                    <td>0.00</td>
                  </tr>
                  <tr>
                    <th>6</th>
                    <td />
                    <td />
                    <td />
                  </tr>
                </tbody>
              </table>

              <div className="formula">ƒx　=STAY_BULLISH(FOREVER)</div>
              <div className="tab">Employee Registry</div>
            </div>
          </div>
        </section>

        <div className="strip">
          <div className="track">
            <span>
              ✳ CORPORATE CULTURE. DEGEN BEHAVIOUR.　 ✳ NO BEARS ALLOWED.　 ✳
              FREE MINT.　
            </span>
            <span aria-hidden="true">
              ✳ CORPORATE CULTURE. DEGEN BEHAVIOUR.　 ✳ NO BEARS ALLOWED.　 ✳
              FREE MINT.　
            </span>
          </div>
        </div>

        <section className="dept" id="departments">
          <div className="sectionhead">
            <h2>Open departments.</h2>
            <span className="small" style={{ marginTop: 0 }}>
              HR / 003
            </span>
          </div>

          <div className="cards">
            <article className="job">
              <div className="jobnum">01 / EXECUTIVE</div>
              <h3>The Boardroom</h3>
              <p>Big decisions. Bigger egos. Absolutely no agenda.</p>
            </article>

            <article className="job">
              <div className="jobnum">02 / OPERATIONS</div>
              <h3>The Cubicle</h3>
              <p>Powered by caffeine, spreadsheets and pure delusion.</p>
            </article>

            <article className="job">
              <div className="jobnum">03 / FINANCE</div>
              <h3>Bull Street</h3>
              <p>Buy high. Stay bullish. Never read the reports.</p>
            </article>
          </div>
        </section>
      </main>
    </>
  );
}
