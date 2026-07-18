import React from 'react';
import { NavLink } from 'react-router-dom';
import './Sidebar.css';

/**
 * Reusable sidebar used by both the trader app and the admin panel.
 * `sections` = [{ label: 'CORE', items: [{ to, icon, label }] }]
 */
function Sidebar({ brandName, brandTag, sections, footer, isOpen }) {
  return (
    <aside className={`cj-sidebar${isOpen ? ' is-open' : ''}`}>
      <div className="cj-sidebar-brand">
        <div className="cj-brand-mark">
          <i className="bi bi-bar-chart-line-fill"></i>
        </div>
        <div>
          <div className="cj-brand-name">{brandName}</div>
          <div className="cj-brand-tag">{brandTag}</div>
        </div>
      </div>

      <nav className="cj-sidebar-nav">
        {sections.map((section) => (
          <div className="cj-nav-section" key={section.label}>
            <div className="cj-nav-section-label">{section.label}</div>
            {section.items.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) => `cj-sidebar-link${isActive ? ' is-active' : ''}`}
              >
                <i className={`bi ${item.icon}`}></i>
                <span>{item.label}</span>
              </NavLink>
            ))}
          </div>
        ))}
      </nav>

      {footer && <div className="cj-sidebar-footer">{footer}</div>}
    </aside>
  );
}

export default Sidebar;
