import { useState } from 'react';
import { Button, Drawer, Input, Modal, type DrawerPosition } from '../index';
import { PageHeader, Section } from '../layout/demo';

const placements: DrawerPosition[] = ['start', 'end', 'top', 'bottom', 'fullscreen'];

type DemoKey =
  | DrawerPosition
  | 'cart'
  | 'menu'
  | 'customHeader'
  | 'long'
  | 'sheet'
  | 'translucent'
  | 'instant'
  | 'wide'
  | 'static'
  | 'scroll';

const longBody = Array.from({ length: 24 }, (_, i) => (
  <p key={i}>
    Baris {i + 1} — body drawer punya <code>overflow-y: auto</code> dan
    <code> min-height: 0</code>, jadi hanya area body yang scroll.
  </p>
));

export const ModalDrawerPage = () => {
  const [openModal, setOpenModal] = useState(false);
  const [active, setActive] = useState<DemoKey | null>(null);
  const open = (key: DemoKey) => () => setActive(key);
  const close = () => setActive(null);

  return (
    <>
      <PageHeader
        title="Modal & Drawer"
        description="Native <dialog> based modal and drawer. Bootstrap 6 structure, DaisyUI design."
      />

      <Section title="Modal">
        <Button onClick={() => setOpenModal(true)}>Open Modal</Button>
        <Modal
          open={openModal}
          onClose={() => setOpenModal(false)}
          aria-labelledby="q-modal-title"
        >
          <h2 id="q-modal-title">User Settings</h2>
          <p>Modal berbasis native &lt;dialog&gt; dengan backdrop.</p>
          <Input placeholder="Nama" autoFocus />
          <div className="q-row" style={{ justifyContent: 'flex-end', marginTop: '1rem' }}>
            <Button outline onClick={() => setOpenModal(false)}>
              Close
            </Button>
          </div>
        </Modal>
      </Section>

      <Section title="Drawer — placement">
        <div className="q-row">
          {placements.map((p) => (
            <Button key={p} outline={p !== 'start'} onClick={open(p)}>
              {p}
            </Button>
          ))}
        </div>
        {placements.map((p) => (
          <Drawer
            key={p}
            open={active === p}
            onClose={close}
            position={p}
            title={`${p} drawer`}
          >
            <p>
              Panel slide dari tepi <strong>{p}</strong>. Tekan{' '}
              <kbd className="kbd kbd-sm">Esc</kbd> atau klik backdrop untuk
              menutup.
            </p>
          </Drawer>
        ))}
      </Section>

      <Section title="Drawer — structure">
        <p className="q-muted">
          Struktur Bootstrap 6: <code>.q-drawer-header</code> (judul + close),{' '}
          <code>.q-drawer-body</code> (scrollable), <code>.q-drawer-footer</code>{' '}
          (opsional, sticky di bawah).
        </p>
        <div className="q-row">
          <Button onClick={open('cart')}>Header + footer</Button>
          <Button onClick={open('menu')}>DaisyUI menu</Button>
          <Button onClick={open('customHeader')}>Custom header</Button>
          <Button onClick={open('long')}>Long body (scroll)</Button>
        </div>

        <Drawer
          open={active === 'cart'}
          onClose={close}
          position="end"
          title="Your cart"
          footer={
            <>
              <Button outline onClick={close}>
                Cancel
              </Button>
              <Button kind="primary" onClick={close}>
                Checkout
              </Button>
            </>
          }
        >
          <p>Item 1 — $99.00</p>
          <p>Item 2 — $24.00</p>
          <p className="q-muted">Total: $123.00</p>
        </Drawer>

        <Drawer
          open={active === 'menu'}
          onClose={close}
          position="start"
          title="Navigation"
        >
          <ul className="menu w-full p-0">
            <li>
              <a className="menu-active">Dashboard</a>
            </li>
            <li>
              <a>Projects</a>
            </li>
            <li>
              <details>
                <summary>Settings</summary>
                <ul>
                  <li>
                    <a>Profile</a>
                  </li>
                  <li>
                    <a>Billing</a>
                  </li>
                </ul>
              </details>
            </li>
          </ul>
        </Drawer>

        <Drawer
          open={active === 'customHeader'}
          onClose={close}
          position="end"
          header={
            <div className="q-drawer-header">
              <h5 className="q-drawer-title">
                Filters <span className="badge badge-primary badge-sm">3</span>
              </h5>
              <button
                type="button"
                className="q-close"
                aria-label="Close"
                onClick={close}
              />
            </div>
          }
        >
          <p>Header bebas lewat prop `header` (markup sendiri).</p>
        </Drawer>

        <Drawer
          open={active === 'long'}
          onClose={close}
          position="end"
          title="Long body"
        >
          {longBody}
        </Drawer>
      </Section>

      <Section title="Drawer — variants & options">
        <div className="q-row">
          <Button onClick={open('sheet')}>Sheet</Button>
          <Button onClick={open('translucent')}>Translucent</Button>
          <Button onClick={open('instant')}>Instant</Button>
          <Button onClick={open('wide')}>size="lg"</Button>
          <Button onClick={open('static')}>Static backdrop</Button>
          <Button onClick={open('scroll')}>Non-modal (page scroll)</Button>
        </div>

        <Drawer
          open={active === 'sheet'}
          onClose={close}
          variant="sheet"
          title="Share"
        >
          <p>
            Bottom sheet: flush ke bawah, sudut atas rounded, di layar ≥1024px
            max-width 760px dan center.
          </p>
        </Drawer>

        <Drawer
          open={active === 'translucent'}
          onClose={close}
          position="start"
          variant="translucent"
          title="Translucent"
        >
          <p>Panel semi transparan dengan blur di belakangnya.</p>
        </Drawer>

        <Drawer
          open={active === 'instant'}
          onClose={close}
          position="end"
          variant="instant"
          title="Instant"
        >
          <p>Tanpa animasi slide (varian `instant`).</p>
        </Drawer>

        <Drawer
          open={active === 'wide'}
          onClose={close}
          position="end"
          size="lg"
          title="Wide drawer"
        >
          <p>Lebar 24rem lewat `size="lg"` (atau `width="30rem"`).</p>
        </Drawer>

        <Drawer
          open={active === 'static'}
          onClose={close}
          position="start"
          backdrop="static"
          title="Static backdrop"
        >
          <p>
            Klik di luar tidak menutup. <kbd className="kbd kbd-sm">Esc</kbd>{' '}
            tetap menutup karena <code>keyboard</code> default <code>true</code>.
          </p>
        </Drawer>

        <Drawer
          open={active === 'scroll'}
          onClose={close}
          position="end"
          backdrop={false}
          scroll
          title="Non-modal"
        >
          <p>
            <code>backdrop=&#123;false&#125;</code> + <code>scroll</code> →
            dibuka dengan <code>show()</code>: tanpa backdrop, tanpa focus trap,
            halaman di belakang tetap bisa di-scroll.
          </p>
        </Drawer>
      </Section>
    </>
  );
};
