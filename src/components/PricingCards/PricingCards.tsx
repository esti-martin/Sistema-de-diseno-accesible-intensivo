import { useId, type ComponentPropsWithoutRef, type MouseEventHandler } from 'react';
import { Link } from '../Link';
import './PricingCards.css';

/** Valores de la propiedad `Type` del set `PricingCards` en Figma. */
export type PricingCardsType = 'Popular' | 'Default';

export type PricingCardsProps = Omit<ComponentPropsWithoutRef<'article'>, 'children'> & {
  /** Variante visual (propiedad `Type` de Figma). `Popular` añade la etiqueta y el borde destacado. */
  type?: PricingCardsType;
  /** Etiqueta de la tarjeta destacada (parte 1 de la anatomía). Solo se ve en `Popular`. */
  label?: string;
  /** Título: nombre del plan (parte 2). Es también el nombre accesible de la tarjeta. */
  heading: string;
  /** Nivel del encabezado del título. Por defecto `3`, dentro de una sección con `<h2>`. */
  headingLevel?: 2 | 3 | 4;
  /** Precio con su moneda, formateado según el idioma de la página: «0€», «29,00 €». */
  price: string;
  /** Periodicidad del cobro, sin la barra: «mensual», «anual», «pago único». La barra la pone la componente. */
  period: string;
  /** Descripción: resumen breve del propósito del plan (parte 4). */
  description: string;
  /** Destino del enlace de la tarjeta (parte 5): el flujo de alta o contratación de este plan. */
  href: string;
  /**
   * Texto del enlace (parte 5). Es su nombre accesible, así que tiene que ser distinto en cada tarjeta:
   * «Apuntarme a la newsletter», «Unirme al club».
   */
  action: string;
  /** Se llama al pulsar el enlace. */
  onActionClick?: MouseEventHandler<HTMLAnchorElement>;
  /** Puntos clave: características o ventajas del plan (parte 6). */
  features: string[];
};

/** Icono `lucide/circle-check` de Figma. Decorativo: el texto del punto ya lo dice todo. */
const CircleCheck = () => (
  <svg className="ab-pricing-cards__icono" viewBox="0 0 16 16" fill="none" aria-hidden="true" focusable="false">
    <path
      d="M10.6667 6L7 9.66667L5.33333 8M14.6667 8C14.6667 11.6819 11.6819 14.6667 8 14.6667C4.3181 14.6667 1.33333 11.6819 1.33333 8C1.33333 4.3181 4.3181 1.33333 8 1.33333C11.6819 1.33333 14.6667 4.3181 14.6667 8Z"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

/**
 * Presenta un plan de suscripción o de precios para compararlo con otros y elegirlo.
 * La tarjeta solo informa: lo único interactivo es su enlace con aspecto de botón (`Link` Primary).
 *
 * Sin patrón APG: es un `<article>` con encabezado. El enlace sigue el patrón Link:
 * https://www.w3.org/WAI/ARIA/apg/patterns/link/
 */
export function PricingCards({
  type = 'Default',
  label = 'El más popular',
  heading,
  headingLevel = 3,
  price,
  period,
  description,
  href,
  action,
  onActionClick,
  features,
  className,
  ...rest
}: PricingCardsProps) {
  const idTitulo = useId();
  const Encabezado = `h${headingLevel}` as const;

  return (
    <article
      aria-labelledby={idTitulo}
      {...rest}
      data-type={type}
      className={['ab-pricing-cards', className].filter(Boolean).join(' ')}
    >
      {type === 'Popular' && <p className="ab-pricing-cards__etiqueta outstanding-xs">{label}</p>}
      <div className="ab-pricing-cards__cuerpo">
        <div className="ab-pricing-cards__cabecera">
          <Encabezado id={idTitulo} className="ab-pricing-cards__titulo title-s">
            {heading}
          </Encabezado>
          <p className="ab-pricing-cards__precio">
            {/* Para lectores de pantalla: importe y periodo en un solo texto, así se leen de una vez. */}
            <span className="ab-pricing-cards__precio-leido">{`${price} ${period}`}</span>
            <span className="ab-pricing-cards__importe title-xl" aria-hidden="true">
              {price}
            </span>
            <span className="ab-pricing-cards__periodo body-xs" aria-hidden="true">
              /{period}
            </span>
          </p>
          <p className="ab-pricing-cards__descripcion body-xs">{description}</p>
        </div>
        <div className="ab-pricing-cards__accion">
          <Link type="Primary" href={href} onClick={onActionClick}>
            {action}
          </Link>
        </div>
        <ul className="ab-pricing-cards__lista" aria-label={`Características de ${heading}`}>
          {features.map((punto) => (
            <li key={punto} className="ab-pricing-cards__punto body-xs">
              <CircleCheck />
              {punto}
            </li>
          ))}
        </ul>
      </div>
    </article>
  );
}
