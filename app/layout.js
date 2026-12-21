import './globals.css';
import './editor.css';
import './home.css';
import './blog-theme.css';
import './admin.css';
import site from '../site.json';

export const metadata = {
  ...(site.siteUrl ? { metadataBase: new URL(site.siteUrl) } : {}),
  title: { default: site.name, template: '%s | ' + site.name },
  description: site.description,
};

export default function Layout({ children }) {
  return <html lang="hi-Latn"><body><main>{children}</main></body></html>;
}
'
