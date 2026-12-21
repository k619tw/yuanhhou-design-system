const R = window.React;
function mk(t, p, k, many) {
  const props = Object.assign({}, p);
  if (k !== undefined) props.key = k;
  if (many && Array.isArray(props.children)) {
    const c = props.children;
    delete props.children;
    return R.createElement(t, props, ...c);
  }
  return R.createElement(t, props);
}
module.exports = { jsx: (t, p, k) => mk(t, p, k, false), jsxs: (t, p, k) => mk(t, p, k, true), Fragment: R.Fragment };
