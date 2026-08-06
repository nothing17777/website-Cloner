export default function Consider() {
  return (
    <section className="section section-consider">
        <div className="content">
          <div className="section-header">
            <h2 className="t-section-headline">Get to know iPhone.</h2>
          </div>
          <ul className="scroller" style={{ listStyle: 'none', margin: '0', padding: '0 0 20px' }}>

            <li className="feature-card theme-dark">
              <div className="feature-card-copy">
                <p className="feature-card-label">Innovation</p>
                <h3 className="t-card-headline">Beautiful and durable, by design.</h3>
              </div>
              <div className="feature-card-image">
                <img src="/assets/innovation__fmir5mp9zpay_large.jpg"
                     alt="iPhone 17 Pro in cosmic orange, back exterior showing the Pro Fusion camera system." loading="lazy" />
              </div>
              <button className="feature-card-plus" aria-label="Learn more about iPhone design">+</button>
            </li>

            <li className="feature-card theme-dark">
              <div className="feature-card-copy">
                <p className="feature-card-label">Cutting-Edge Cameras</p>
                <h3 className="t-card-headline">Picture your best photos and videos.</h3>
              </div>
              <div className="feature-card-image">
                <img src="/assets/camera__dez4cvpw83sm_large.jpg"
                     alt="Close-up black and white photo of a person in sunglasses and a large hat." loading="lazy" />
              </div>
              <button className="feature-card-plus" aria-label="Learn more about iPhone cameras">+</button>
            </li>

            <li className="feature-card theme-dark">
              <div className="feature-card-copy">
                <p className="feature-card-label">Chip and Battery Life</p>
                <h3 className="t-card-headline">Fast that lasts.</h3>
              </div>
              <div className="feature-card-image">
                <img src="/assets/chip__fh5j5on49p2e_large.jpg"
                     alt="Apple A19 Pro chip." loading="lazy" />
              </div>
              <button className="feature-card-plus" aria-label="Learn more about chip and battery life">+</button>
            </li>

            <li className="feature-card theme-dark">
              <div className="feature-card-copy">
                <p className="feature-card-label">iOS and Apple Intelligence</p>
                <h3 className="t-card-headline">New look. Even more magic.</h3>
              </div>
              <div className="feature-card-image">
                <img src="/assets/ios__8z58j1o80yqi_large.jpg"
                     alt="Hand holding iPhone 17 Pro with a message pop-up on a personalized Lock Screen." loading="lazy" />
              </div>
              <button className="feature-card-plus" aria-label="Learn more about iOS and Apple Intelligence">+</button>
            </li>

            <li className="feature-card theme-dark">
              <div className="feature-card-copy">
                <p className="feature-card-label">Environment</p>
                <h3 className="t-card-headline">Designed with the earth in mind.</h3>
              </div>
              <div className="feature-card-image">
                <img src="/assets/environment__c8tpot4ti2qa_large.jpg"
                     alt="iPhone Air in Sky Blue, back exterior showing the Fusion camera system." loading="lazy" />
              </div>
              <button className="feature-card-plus" aria-label="Learn more about the environment">+</button>
            </li>

            <li className="feature-card theme-dark">
              <div className="feature-card-copy">
                <p className="feature-card-label">Privacy</p>
                <h3 className="t-card-headline">Your data. Just where you want it.</h3>
              </div>
              <div className="feature-card-image">
                <img src="/assets/privacy__cv4ztv5gebyq_large.jpg"
                     alt="Silver Apple logo with a padlock loop replacing the leaf." loading="lazy" />
              </div>
              <button className="feature-card-plus" aria-label="Learn more about privacy">+</button>
            </li>

            <li className="feature-card theme-dark">
              <div className="feature-card-copy">
                <p className="feature-card-label">Peace of Mind</p>
                <h3 className="t-card-headline">Helpful features. On and off the grid.</h3>
              </div>
              <div className="feature-card-image">
                <img src="/assets/safety__grtwyqpan8yi_large.jpg"
                     alt="Overhead zoomed-out photo of Earth." loading="lazy" />
              </div>
              <button className="feature-card-plus" aria-label="Learn more about safety features">+</button>
            </li>

          </ul>
        </div>
      </section>
  );
}
