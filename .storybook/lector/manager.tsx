// Pestaña «Lector de pantalla» de Storybook, junto a Interactions y Accessibility.
// Enseña lo que envía lector.ts: cada paso, lo que se anuncia y si coincide con lo esperado.
// Usa el tema de Storybook (.storybook/theme.ts), que sale de los tokens de Autiblog.
// Storybook compila su interfaz con el JSX clásico, que necesita `React` importado.
import React, { useSyncExternalStore } from 'react';
import { Badge, EmptyTabContent, ScrollArea } from 'storybook/internal/components';
import { addons, types, useStorybookState } from 'storybook/manager-api';
import { styled } from 'storybook/theming/emotion';
import { EVENTO_LECTOR, type Paso, type Transcripcion } from './transcripcion';

const ADDON_ID = 'autiblog/lector';
const PANEL_ID = `${ADDON_ID}/panel`;

// La transcripción se guarda fuera de la pestaña para recibirla aunque esté cerrada.
let ultima: Transcripcion | null = null;
const avisar = new Set<() => void>();

function useTranscripcion() {
  const { storyId } = useStorybookState();
  const transcripcion = useSyncExternalStore(
    (cambio) => {
      avisar.add(cambio);
      return () => avisar.delete(cambio);
    },
    () => ultima,
  );
  return transcripcion?.storyId === storyId ? transcripcion : null;
}

const Contenido = styled.div(({ theme }) => ({
  padding: theme.layoutMargin,
  color: theme.color.defaultText,
  fontSize: theme.typography.size.s2,
}));

const Aviso = styled.p(({ theme }) => ({
  margin: 0,
  marginBlockEnd: theme.layoutMargin,
  color: theme.textMutedColor,
}));

const Pasos = styled.ol({ margin: 0, padding: 0, listStyle: 'none' });

const Fila = styled.li(({ theme }) => ({
  paddingBlock: theme.layoutMargin,
  borderBlockStart: `thin solid ${theme.appBorderColor}`,
}));

const Accion = styled.p(({ theme }) => ({
  margin: 0,
  marginBlockEnd: theme.layoutMargin / 2,
  fontWeight: theme.typography.weight.bold,
}));

const Frases = styled.ul({ margin: 0, padding: 0, listStyle: 'none' });

const Resultado = styled.div(({ theme }) => ({ marginBlockStart: theme.layoutMargin / 2 }));

// Solo el icono lleva color: el verde del tema no llega a 4,5:1 como texto sobre este fondo.
const Icono = styled.span<{ cumple: boolean }>(({ theme, cumple }) => ({
  color: cumple ? theme.color.positiveText : theme.color.negativeText,
  fontWeight: theme.typography.weight.bold,
}));

const Titulo = styled.span(({ theme }) => ({
  display: 'flex',
  alignItems: 'center',
  gap: theme.layoutMargin / 2,
}));

const Lista = ({ frases }: { frases: string[] }) =>
  frases.length ? (
    <Frases>
      {frases.map((frase, i) => (
        <li key={i}>«{frase}»</li>
      ))}
    </Frases>
  ) : (
    <span>No se anuncia nada.</span>
  );

const FilaPaso = ({ paso }: { paso: Paso }) => (
  <Fila>
    <Accion>{paso.accion}</Accion>
    <Lista frases={paso.frases} />
    {paso.cumple === true && (
      <Resultado>
        <Icono cumple aria-hidden="true">✓ </Icono>Coincide con lo esperado
      </Resultado>
    )}
    {paso.cumple === false && (
      <Resultado>
        <Icono cumple={false} aria-hidden="true">✗ </Icono>No coincide. Se esperaba:
        <Lista frases={paso.esperado ?? []} />
      </Resultado>
    )}
  </Fila>
);

function Panel() {
  const transcripcion = useTranscripcion();
  if (!transcripcion?.pasos.length) {
    return (
      <EmptyTabContent
        title="Todavía no hay nada que leer"
        description="Aquí verás lo que anunciaría un lector de pantalla cuando termine de cargar la historia. Si no aparece nada, mira en Interactions si la historia ha fallado."
      />
    );
  }
  return (
    <ScrollArea vertical>
      <Contenido>
        <Aviso>
          Lector simulado. No sustituye a NVDA ni a VoiceOver.
          {transcripcion.modo === 'lectura' && ' Esta historia no tiene prueba de lector: es solo su lectura completa.'}
        </Aviso>
        <Pasos aria-label="Lo que anuncia el lector de pantalla">
          {transcripcion.pasos.map((paso, i) => (
            <FilaPaso key={i} paso={paso} />
          ))}
        </Pasos>
      </Contenido>
    </ScrollArea>
  );
}

/** Nombre de la pestaña, con el número de pasos que fallan, como en Accessibility. */
function TituloPestana() {
  const fallos = useTranscripcion()?.pasos.filter((paso) => paso.cumple === false).length ?? 0;
  return (
    <Titulo>
      Lector de pantalla
      {fallos > 0 && (
        <Badge compact status="negative">
          <span role="img" aria-label={fallos === 1 ? '1 fallo' : `${fallos} fallos`}>
            {fallos}
          </span>
        </Badge>
      )}
    </Titulo>
  );
}

addons.register(ADDON_ID, (api) => {
  api.on(EVENTO_LECTOR, (transcripcion: Transcripcion) => {
    ultima = transcripcion;
    for (const cambio of avisar) cambio();
  });
  addons.add(PANEL_ID, {
    type: types.PANEL,
    title: () => <TituloPestana />,
    match: ({ viewMode }) => viewMode === 'story',
    render: ({ active }) => (active ? <Panel /> : null),
  });
});
