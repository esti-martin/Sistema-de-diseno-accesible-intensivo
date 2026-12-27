// La interfaz de Storybook (menú lateral, barra y paneles) con la marca de Autiblog.
import { addons } from 'storybook/manager-api';
import '../src/tokens/fonts.css';
import '../src/tokens/tokens.css';
import './controls.css';
import './manager.css';
import { version } from '../package.json';
import logoAutiblog from '../src/assets/logo-autiblog.png';
import { autiblogTheme } from './theme';

// Junto al logo, la versión publicada de la librería: sale de package.json, que se actualiza al publicar.
// Storybook solo deja poner texto al lado del logo si la marca se le da como HTML, sin brandImage.
const brandTitle = `<img class="marca-logo" src="${logoAutiblog}" alt="Autiblog" /><span class="marca-version body-xxs">v${version}</span>`;

addons.setConfig({ theme: { ...autiblogTheme, brandImage: null, brandTitle } });
