// La interfaz de Storybook (menú lateral, barra y paneles) con la marca de Autiblog.
import { addons } from 'storybook/manager-api';
import '../src/tokens/fonts.css';
import '../src/tokens/tokens.css';
import './controls.css';
import './manager.css';
import { autiblogTheme } from './theme';

addons.setConfig({ theme: autiblogTheme });
