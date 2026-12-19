
function ServiceIllustration({ type, className = "" }) {
  return (
    <div
      className={`service-illustration service-illustration--${type} ${className}`}
      aria-hidden="true"
    >
      <div className="si-glow" />

      <div className="si-window">
        <div className="si-window-bar">
          <span />
          <span />
          <span />
          <div className="si-window-label">S-DEVWORKS</div>
        </div>

        {type === "web" && (
          <div className="si-web">
            <div className="si-web-nav">
              <b>STUDIO.</b>
              <span>Home　 About　 Services</span>
            </div>
            <div className="si-web-content">
              <div>
                <small>DIGITAL EXPERIENCES</small>
                <strong>Build your<br />next big idea.</strong>
                <i />
                <div className="si-web-button">Explore More</div>
              </div>
              <div className="si-web-art">
                <div className="si-web-circle" />
                <div className="si-web-card" />
              </div>
            </div>
          </div>
        )}

        {type === "app" && (
          <div className="si-app">
            <div className="si-phone">
              <div className="si-phone-notch" />
              <small>GOOD MORNING</small>
              <strong>Your overview</strong>
              <div className="si-app-balance">
                <span>Total activity</span>
                <b>₹ 24,850</b>
                <i>+12.8% this month</i>
              </div>
              <div className="si-app-bars">
                <i /><i /><i /><i /><i /><i />
              </div>
              <div className="si-app-bottom">
                <i /><i /><i /><i />
              </div>
            </div>
            <div className="si-app-float">
              <span>SYNC STATUS</span>
              <b>● Connected</b>
            </div>
          </div>
        )}

        {type === "dashboard" && (
          <div className="si-dashboard">
            <aside>
              <b>SD.</b>
              <i /><i /><i /><i />
            </aside>
            <div className="si-dashboard-main">
              <small>BUSINESS OVERVIEW</small>
              <strong>Dashboard</strong>
              <div className="si-dashboard-stats">
                <div><span>Revenue</span><b>₹ 84.5K</b><i>+18.2%</i></div>
                <div><span>Orders</span><b>1,248</b><i>+8.4%</i></div>
              </div>
              <div className="si-chart">
                <div className="si-chart-line" />
                {[32, 54, 43, 75, 60, 90, 68, 100].map((height, i) => (
                  <i key={i} style={{ height: `${height}%` }} />
                ))}
              </div>
              <div className="si-dashboard-footer">
                <span>Recent activity</span><i /><i /><i />
              </div>
            </div>
          </div>
        )}

        {type === "industrial" && (
          <div className="si-industrial">
            <div className="si-industrial-nav">
              <b>INDUSTRIA</b>
              <span>COMPANY　 PRODUCTS　 CONTACT</span>
            </div>
            <div className="si-industrial-hero">
              <small>ENGINEERING THE FUTURE</small>
              <strong>Built on<br />strength.</strong>
              <i />
              <div className="si-factory">
                <div /><div /><div />
              </div>
            </div>
            <div className="si-industrial-bottom">
              <span>PRECISION</span>
              <span>QUALITY</span>
              <span>INNOVATION</span>
            </div>
          </div>
        )}

        {type === "ecommerce" && (
          <div className="si-shop">
            <div className="si-shop-nav">
              <b>MAISON.</b>
              <span>SHOP　 COLLECTION　 BAG (02)</span>
            </div>
            <small>CURATED FOR EVERYDAY</small>
            <strong>Discover<br />something new.</strong>
            <div className="si-products">
              <div><i className="si-product-one" /><span>Essential One</span><b>₹ 2,499</b></div>
              <div><i className="si-product-two" /><span>Modern Classic</span><b>₹ 3,299</b></div>
              <div><i className="si-product-three" /><span>Daily Edit</span><b>₹ 1,899</b></div>
            </div>
          </div>
        )}

        {type === "cloud" && (
          <div className="si-cloud">
            <div className="si-cloud-top">
              <small>CONNECTED INFRASTRUCTURE</small>
              <strong>One ecosystem.<br />Infinite possibilities.</strong>
            </div>
            <div className="si-cloud-diagram">
              <div className="si-cloud-node si-cloud-client">CLIENT APPS</div>
              <div className="si-cloud-line" />
              <div className="si-cloud-node si-cloud-api">API LAYER</div>
              <div className="si-cloud-branches">
                <i /><i /><i />
              </div>
              <div className="si-cloud-services">
                <span>DATABASE</span>
                <span>SECURITY</span>
                <span>DEPLOYMENT</span>
              </div>
            </div>
            <div className="si-cloud-status">● ALL SYSTEMS OPERATIONAL</div>
          </div>
        )}
      </div>
    </div>
  );
}

export default ServiceIllustration;
