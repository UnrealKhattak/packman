# Packman

One-page shop for Packman vacuum storage bags. Plain HTML, CSS and JavaScript, no build step.

Live demo: https://unrealkhattak.github.io/packman/

- Prices, delivery, WhatsApp and where orders go: `js/config.js`
- The prices in there now are placeholders made up for the demo.
- The shop is a drawer. Any button with `data-shop` opens it, and so does a link ending in `#order`, for example https://unrealkhattak.github.io/packman/#order
- The brand colours are the names at the top of `style.css`; the drawings use them too.
- With `orderEndpoint`, each order arrives as JSON with a `number`. If a customer tries again after a bad connection the same number is sent again, so ignore repeats.
- The site is in demo mode (`sample: true`): sample orders send nothing. Before opening the shop, set it to `false` and delete the `robots` line in `index.html`.

Fonts: Gabarito and Instrument Sans, SIL Open Font License (texts in `fonts/`).

Sounds: real recordings by Freesound users, from the FSD50K collection, cut and layered. Loaded only when a visitor turns sound on.

- [Wood_Knocks.aif](https://freesound.org/s/103998/) by RutgerMuller, CC0
- [plasticbag.wav](https://freesound.org/s/123012/) by j1987, CC0
- [Two plastic bags.wav](https://freesound.org/s/137247/) by xenognosis, CC0
- [cape-swoosh](https://freesound.org/s/161415/) by CosmicEmbers, CC BY 3.0
- [POP.wav](https://freesound.org/s/197990/) by jjhouse4, CC BY 3.0
- [jacket zipping and rustling](https://freesound.org/s/208689/) by Ownederd, CC0
- [Plastic Bag 2 Crunch.wav](https://freesound.org/s/278121/) by gmodeath, CC0
- [flapping cloth.wav](https://freesound.org/s/280205/) by memuse, CC0
- [hissing_gas - zischendes gas.wav](https://freesound.org/s/327534/) by Taberius, CC0
- [Air Hiss](https://freesound.org/s/367125/) by josepharaoh99, CC0
- [Carrot Crunching.wav](https://freesound.org/s/379343/) by Leafs67, CC0
- [Tool-case - Close](https://freesound.org/s/386402/) by ldezem, CC0
- [Tool-case - Big Tool-case close](https://freesound.org/s/386404/) by ldezem, CC0
- [Thump; close.wav](https://freesound.org/s/389665/) by TylerAM, CC0
- [thump- cloth](https://freesound.org/s/389999/) by morganveilleux, CC0
- [Zipper, Big long.wav](https://freesound.org/s/392065/) by Alexbuk, CC0
- [found matress hit.wav](https://freesound.org/s/405705/) by apinasaundi, CC0
- [clean wet gulps.wav](https://freesound.org/s/418853/) by Wizage, CC0
- [Plastic Trash Can](https://freesound.org/s/427390/) by zembacraftworks, CC0
