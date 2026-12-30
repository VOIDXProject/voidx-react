@voidx.at/react - The React adapter
===================================

VOIDX is a free, open-source CAPTCHA system for protecting forms against automated submissions. You 
host the widget and the verification endpoint yourself. Your server can choose between proof of work 
and interactive challenges for each form.

This component mounts a VOIDX client in a React form. It preserves the proof across ordinary
re-renders and releases the widget when the component unmounts.

- Read more at [voidx.at](https://voidx.at)
- Check out our [playground](https://voidx.at/playground)

## Libraries

The [VOIDXProject organisation](https://github.com/VOIDXProject) hosts all official packages of the
VOIDX project.

- [Specification](https://github.com/VOIDXProject/voidx-specification)
- [Integration Examples](https://github.com/VOIDXProject/voidx-examples)

### Frontend

- JavaScript Core: [@voidx.at/client](https://github.com/VOIDXProject/voidx-client)
- Lit: [@voidx.at/lit](https://github.com/VOIDXProject/voidx-lit)
- React: [@voidx.at/react](https://github.com/VOIDXProject/voidx-react) — **← You're here**
- Vue 3: [@voidx.at/vue](https://github.com/VOIDXProject/voidx-vue)
- Web Component: [@voidx.at/webc](https://github.com/VOIDXProject/voidx-webc)

### Backend

- Node/Deno: [@voidx.at/server](https://github.com/VOIDXProject/voidx-server)
    - Adonis: [@voidx.at/adonis](https://github.com/VOIDXProject/voidx-adonis)
- PHP: [voidx.at/server](https://github.com/VOIDXProject/voidx-php)
    - Laravel: [voidx.at/laravel](https://github.com/VOIDXProject/voidx-laravel)
    - OctoberCMS: [RatMD.VoidX](https://github.com/VOIDXProject/voidx-octobercms)
    - WordPress: [voidx](https://github.com/VOIDXProject/voidx-wordpress)
- Python: [voidx-server](https://github.com/VOIDXProject/voidx-python)
    - Django: [django-voidx](https://github.com/VOIDXProject/voidx-django)
    - Django CMS: [djangocms-voidx](https://github.com/VOIDXProject/voidx-djangocms)
    - Wagtail: [wagtail-voidx](https://github.com/VOIDXProject/voidx-wagtail)
- Rust: [voidx-server](https://github.com/VOIDXProject/voidx-rust)

## Requirements

Use a browser with Web Workers and Web Crypto over HTTPS or localhost. Serve the VOIDX
endpoint from the same origin as your form.

- **Usage** — React 18.2 or 19 and matching React DOM and `@voidx.at/client` 0.1.x as a peer dependency.
- **Development** — Node.js 24+ and npm.

## Installation

Install the adapter and the VOIDX client in your React application.

```sh
npm install @voidx.at/client @voidx.at/react
```

## Usage

The adapter imports `@voidx.at/client` for you. Place the widget inside your form.

```tsx
import { VOIDX } from '@voidx.at/react';
import '@voidx.at/react/style.css';

/** Render the check inside the contact form. */
export function ContactCaptcha() {
    return <VOIDX endpoint="/void/challenge" action="contact" trigger="click" />;
}
```

Before processing the form, verify the `void` token and `void_website` honeypot on the server
for the `contact` action.

### Browser without a bundler

Copy `voidx-react.js` and `style.css` from the package’s `dist/` directory to `/assets/`.
The browser module includes the client. Use browser-ready ES modules for React and React DOM that 
share a single React instance.

```html
<!DOCTYPE html>
<html>
<head>
    <link rel="stylesheet" href="/assets/style.css">
    <script type="importmap">
    {
        "imports": {
            "react": "/assets/react.js",
            "react-dom/client": "/assets/react-dom-client.js"
        }
    }
    </script>
</head>
<body>
    <div id="captcha"></div>

    <script type="module">
        import { createElement } from 'react';
        import { createRoot } from 'react-dom/client';
        import { VOIDX } from '/assets/voidx-react.js';

        const options = { endpoint: '/void/challenge', action: 'contact', trigger: 'click' };
        const root = createRoot(document.querySelector('#captcha'));
        root.render(createElement(VOIDX, options));
    </script>
</body>
</html>
```

## Documentation

The client includes an optional Rust module for Argon2id via WebAssembly. See the
[VOIDX documentation](https://voidx.at/docs) for setup, widget options and events.

## Testing

Run the type checks and Vitest suite from the package directory.

```sh
npm ci
npm run typecheck
npm test
```

## Copyright & License

VOIDX and all official packages are completely free to use and will never be paid software.

Published under the [MIT License](./LICENSE.md).  \
Copyright © 2021 - 2026 Sam <sam@rat.md> (https://rat.md)

_rat.md is an OpenSource initiative by pytesNET._
