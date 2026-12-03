'use client';

import dynamic from 'next/dynamic';
import { notFound, useParams } from 'next/navigation';
import { Button } from '../../../shared/atoms/Button';
import { Icon } from '../../../shared/atoms/Icon';
import { FocusView } from '../../../shared/templates/FocusView';
import { GraphFoot } from '../organisms/GraphFoot';
import { GraphList } from '../organisms/GraphList';
import { PeekCard } from '../organisms/PeekCard';
import { shownPeek, useGraphPage } from './useGraphPage';

// three.js is client-only and heavy: load it here, and only here.
const GraphCanvas = dynamic(() => import('../organisms/GraphCanvas').then((m) => m.GraphCanvas), { ssr: false });

/** S9: one crypt's notes, themes and links as a 3D graph, or as a list. */
export function GraphPage() {
  const { cryptId } = useParams<{ cryptId: string }>();
  const { failed, graph, model, state, dispatch, webgl, sparse } = useGraphPage(cryptId);
  if (graph === null) notFound();
  if (failed) return <p>Could not load your account.</p>;

  const list = state.view === 'list' || webgl === false;
  const shown = shownPeek(state);
  const peekNode = shown && model?.nodes.find((node) => node.id === shown.peek.id);

  return (
    <FocusView
      back={`/crypts/${cryptId}`}
      title={graph?.center ?? ''}
      label="Graph"
      busy={!model}
      right={
        model &&
        webgl && (
          <>
            <Button size="sm" onClick={() => dispatch({ type: list ? 'graph' : 'list' })}>
              <Icon name={list ? 'graph' : 'list'} size={16} />
              {list ? 'Show as graph' : 'Show as list'}
            </Button>
            {!list && (
              <Button size="sm" onClick={() => dispatch({ type: 'recenter' })}>
                Recenter
              </Button>
            )}
          </>
        )
      }
    >
      {model && graph && webgl !== null && (list ? (
        <GraphList nodes={model.nodes} />
      ) : (
        <>
          <GraphCanvas
            nodes={model.nodes}
            edges={model.edges}
            hoverId={state.hover?.id ?? null}
            pinnedId={state.pinned?.id ?? null}
            recentered={state.recentered}
            label={`3D graph of ${graph.center}: ${graph.nodes.length} notes and themes. Use Show as list for a text version.`}
            onHover={(peek) => dispatch({ type: 'hover', peek })}
            onClick={(peek) => dispatch({ type: 'click', peek })}
          />
          {shown && peekNode && <PeekCard node={peekNode} peek={shown.peek} pinned={shown.pinned} />}
          <GraphFoot />
          {sparse && (
            <div className="absolute top-[66%] left-1/2 w-105 -translate-1/2 text-center">
              <p className="font-display text-title-s">{sparse}</p>
              <p className="my-[13px] text-small text-ink-quiet">
                Ask a few more questions and the map fills in. Themes and links to other crypts appear on their own.
              </p>
            </div>
          )}
        </>
      ))}
    </FocusView>
  );
}
