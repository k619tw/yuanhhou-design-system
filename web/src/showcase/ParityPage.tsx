import type { ComponentType } from 'react'
import { Badge, Button, Checkbox, IconButton, Radio, Toggle } from '@yuanhhou/ds'
import parity from './parity.json'

/* Test fixture for the Figma-vs-web parity check (scripts/figma-parity.mjs), not a page of the catalog: route #/parity.
   Each case from parity.json is drawn on its own, on the page background, exactly as its Figma twin on the Parity page
   of DS - Components, so the two pictures can be compared. The labels come from parity.json and match Figma, so they
   are not translated. */
const components: Record<string, ComponentType<Record<string, unknown>>> = { Badge, Button, Checkbox, IconButton, Radio, Toggle } as never

export function ParityPage() {
  return (
    <div className="parity">
      {parity.cases.map(({ id, web }) => {
        const Component = components[web.component]
        return (
          <div key={id} className="parity__case" data-parity={id}>
            <Component {...web.props}>{'children' in web ? web.children : undefined}</Component>
          </div>
        )
      })}
    </div>
  )
}
