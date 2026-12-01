import { autoUpdate, computePosition, flip, offset, shift, size, type Placement } from '@floating-ui/dom';

export function attachFloating(
  reference: HTMLElement,
  floating: HTMLElement,
  options: { placement?: Placement; offsetPx?: number; matchWidth?: boolean } = {}
): () => void {
  const { placement = 'bottom-end', offsetPx = 8, matchWidth = false } = options;

  floating.style.position = 'fixed';
  floating.style.top = '0px';
  floating.style.left = '0px';

  const middleware = [
    offset(offsetPx),
    flip({ padding: 8 }),
    shift({ padding: 8 }),
    ...(matchWidth
      ? [
          size({
            apply({ rects, elements }) {
              elements.floating.style.width = `${Math.round(rects.reference.width)}px`;
            }
          })
        ]
      : [])
  ];

  const update = () => {
    void computePosition(reference, floating, {
      strategy: 'fixed',
      placement,
      middleware
    }).then(({ x, y }) => {
      floating.style.left = `${Math.round(x)}px`;
      floating.style.top = `${Math.round(y)}px`;
    });
  };

  return autoUpdate(reference, floating, update);
}
