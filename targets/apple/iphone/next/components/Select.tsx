export default function Select() {
  return (
    <section className="section section-select background-alt">
        <div className="content">
          <div className="section-header">
            <h2 className="t-section-headline">Explore the lineup.</h2>
            <a className="section-header-link" href="https://www.apple.com/iphone/compare/">Compare all models</a>
          </div>
          <ul className="scroller" style={{ listStyle: 'none', margin: '0', padding: '0 0 20px' }}>

            <li className="product-tile">
              <img src="/assets/iphone_17pro__t1j902iw6kya_large.jpg"
                   alt="iPhone 17 Pro in cosmic orange finish showing partial-screen display and side angle." loading="lazy" />
              <h3 className="t-tile-headline">iPhone 17 Pro</h3>
              <div className="tile-colors" aria-label="Cosmic Orange, Deep Blue, Silver">
                <span style={{ background: '#c96a3a' }} title="Cosmic Orange"></span>
                <span style={{ background: '#3a4a63' }} title="Deep Blue"></span>
                <span style={{ background: '#dedede' }} title="Silver"></span>
              </div>
              <p className="t-tile-positioning tile-positioning">Innovative design for ultimate performance and battery life.</p>
              <p className="tile-price">From $1099 or $45.79/mo. for 24 mo.<sup><a href="#footnote-13">10</a></sup></p>
              <div className="tile-ctas">
                <a className="button" href="https://www.apple.com/us/shop/goto/buy_iphone/iphone_17_pro">Buy</a>
                <a className="button-secondary" href="https://www.apple.com/iphone-17-pro/">Learn more</a>
              </div>
            </li>

            <li className="product-tile">
              <img src="/assets/iphone_air__b5qmgl05ojyq_large.jpg"
                   alt="iPhone Air in Sky Blue finish, partial-screen display and side angle." loading="lazy" />
              <h3 className="t-tile-headline">iPhone Air</h3>
              <div className="tile-colors" aria-label="Sky Blue, Light Gold, Cloud White, Space Black">
                <span style={{ background: '#a8c4dd' }} title="Sky Blue"></span>
                <span style={{ background: '#e4d5b7' }} title="Light Gold"></span>
                <span style={{ background: '#f0efeb' }} title="Cloud White"></span>
                <span style={{ background: '#22222a' }} title="Space Black"></span>
              </div>
              <p className="t-tile-positioning tile-positioning">The thinnest iPhone ever. With the power of pro inside.</p>
              <p className="tile-price">From $999 or $41.62/mo. for 24 mo.<sup><a href="#footnote-13">10</a></sup></p>
              <div className="tile-ctas">
                <a className="button" href="https://www.apple.com/us/shop/goto/buy_iphone/iphone_air">Buy</a>
                <a className="button-secondary" href="https://www.apple.com/iphone-air/">Learn more</a>
              </div>
            </li>

            <li className="product-tile">
              <img src="/assets/iphone_17__fb1277oq3eaa_large.jpg"
                   alt="iPhone 17 in Lavender finish, partial-screen display and side angle." loading="lazy" />
              <h3 className="t-tile-headline">iPhone 17</h3>
              <div className="tile-colors" aria-label="Lavender, Sage, Mist Blue, White, Black">
                <span style={{ background: '#d5cbe4' }} title="Lavender"></span>
                <span style={{ background: '#c3cdb8' }} title="Sage"></span>
                <span style={{ background: '#b9c9d8' }} title="Mist Blue"></span>
                <span style={{ background: '#f2f1ee' }} title="White"></span>
                <span style={{ background: '#1f1f21' }} title="Black"></span>
              </div>
              <p className="t-tile-positioning tile-positioning">Even more delightful. Even more durable.</p>
              <p className="tile-price">From $799 or $33.29/mo. for 24 mo.<sup><a href="#footnote-13">10</a></sup></p>
              <div className="tile-ctas">
                <a className="button" href="https://www.apple.com/us/shop/goto/buy_iphone/iphone_17">Buy</a>
                <a className="button-secondary" href="https://www.apple.com/iphone-17/">Learn more</a>
              </div>
            </li>

            <li className="product-tile">
              <img src="/assets/iphone_17e__cq5ygzct314y_large.jpg"
                   alt="Front and back of iPhone 17e in soft pink." loading="lazy" />
              <h3 className="t-tile-headline">iPhone 17e</h3>
              <div className="tile-colors" aria-label="Soft Pink, White, Black">
                <span style={{ background: '#e8cdd2' }} title="Soft Pink"></span>
                <span style={{ background: '#f2f1ee' }} title="White"></span>
                <span style={{ background: '#1f1f21' }} title="Black"></span>
              </div>
              <p className="t-tile-positioning tile-positioning">Feature stacked. Value packed.</p>
              <p className="tile-price">From $599 or $24.95/mo. for 24 mo.<sup><a href="#footnote-13">10</a></sup></p>
              <div className="tile-ctas">
                <a className="button" href="https://www.apple.com/us/shop/goto/buy_iphone/iphone_17e">Buy</a>
                <a className="button-secondary" href="https://www.apple.com/iphone-17e/">Learn more</a>
              </div>
            </li>

            <li className="product-tile">
              <img src="/assets/iphone_16__b6tkv86m2gc2_large.jpg"
                   alt="iPhone 16 in Ultramarine finish, partial-screen display and side angle." loading="lazy" />
              <h3 className="t-tile-headline">iPhone 16</h3>
              <div className="tile-colors" aria-label="Ultramarine, Teal, Pink, White, Black">
                <span style={{ background: '#a8b3e8' }} title="Ultramarine"></span>
                <span style={{ background: '#b4d0cd' }} title="Teal"></span>
                <span style={{ background: '#e9c9d0' }} title="Pink"></span>
                <span style={{ background: '#f2f1ee' }} title="White"></span>
                <span style={{ background: '#1f1f21' }} title="Black"></span>
              </div>
              <p className="t-tile-positioning tile-positioning">Amazing performance. Durable design.</p>
              <p className="tile-price">From $699 or $29.12/mo. for 24 mo.<sup><a href="#footnote-13">10</a></sup></p>
              <div className="tile-ctas">
                <a className="button" href="https://www.apple.com/us/shop/goto/buy_iphone/iphone_16">Buy</a>
                <a className="button-secondary" href="https://www.apple.com/iphone-16/specs/">Learn more</a>
              </div>
            </li>

          </ul>
        </div>
      </section>
  );
}
