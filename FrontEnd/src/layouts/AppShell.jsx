import React, { useState } from 'react';
import Sidebar from './Sidebar';
import Topbar from './Topbar';
import './AppShell.css';

function AppShell({ brandName, brandTag, sections, footer, topbarProps, children }) {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <div className="cj-shell">
      <Sidebar
        brandName={brandName}
        brandTag={brandTag}
        sections={sections}
        footer={footer}
        isOpen={menuOpen}
      />

      {menuOpen && <div className="cj-scrim" onClick={() => setMenuOpen(false)} />}

      <div className="cj-shell-main">
        <Topbar onMenuClick={() => setMenuOpen((v) => !v)} {...topbarProps} />
        <main className="cj-shell-content">{children}</main>
      </div>
    </div>
  );
}

export default AppShell;
