import { Children, cloneElement, isValidElement } from "react";
import type { ComponentProps, CSSProperties, ReactNode } from "react";

export function css(declarations: string): CSSProperties {
  return Object.fromEntries(
    declarations
      .split(";")
      .filter(Boolean)
      .map((declaration) => {
        const [property, ...value] = declaration.split(":");
        const name = property.trim().replace(/-([a-z])/g, (_, letter) => letter.toUpperCase());
        return [name, value.join(":").trim()];
      }),
  );
}

export function keyed(children: ReactNode, separator?: string) {
  const nodes = Children.toArray(children);
  return separator ? nodes.flatMap((node, index) => (index ? [separator, node] : [node])) : nodes;
}

export function childrenOr(children: ReactNode[], fallback: ReactNode) {
  return children.length ? children : fallback;
}

export function DemoSelect({ children, ...props }: ComponentProps<"select">) {
  let defaultValue: ComponentProps<"select">["defaultValue"];
  const options = Children.map(children, (option) => {
    if (
      !isValidElement<ComponentProps<"option">>(option) ||
      !Object.hasOwn(option.props, "selected")
    )
      return option;
    const { value, children: label } = option.props;
    if (option.props.selected) defaultValue = value ?? Children.toArray(label).join("");
    return cloneElement(option, { selected: undefined });
  });

  return (
    <select {...props} defaultValue={defaultValue}>
      {options}
    </select>
  );
}

const iconShapes = {
  128274: (
    <>
      <rect x="3" y="7" width="10" height="7" rx="1" />
      <path d="M5.5 7V5a2.5 2.5 0 0 1 5 0v2" />
    </>
  ),
  127908: (
    <>
      <rect x="6" y="1.5" width="4" height="8" rx="2" />
      <path d="M3.5 7.5a4.5 4.5 0 0 0 9 0v.5M8 12v2.5M5.5 14.5h5" />
    </>
  ),
  128269: (
    <>
      <circle cx="7" cy="7" r="4.5" />
      <path d="M10.5 10.5L14 14" />
    </>
  ),
  9993: (
    <>
      <rect x="1.5" y="3.5" width="13" height="9" rx="1" />
      <path d="M2 4.5l6 4.5 6-4.5" />
    </>
  ),
  128241: (
    <>
      <rect x="4.5" y="1.5" width="7" height="13" rx="1.2" />
      <path d="M7 12.5h2" />
    </>
  ),
  128196: <path d="M4 1.5h5l3 3v10H4zM9 1.5v3h3" />,
  128276: <path d="M4 11V7a4 4 0 0 1 8 0v4l1 1.5H3zM6.5 14.5h3" />,
  128100: (
    <>
      <circle cx="8" cy="5" r="2.5" />
      <path d="M3 14a5 5 0 0 1 10 0" />
    </>
  ),
  128222: (
    <path d="M4 2h2l1 3-1.5 1a7 7 0 0 0 4.5 4.5l1-1.5 3 1v2a1 1 0 0 1-1 1A11 11 0 0 1 3 3a1 1 0 0 1 1-1z" />
  ),
};

export function Icon({ name }: { name: keyof typeof iconShapes }) {
  return (
    <svg
      aria-hidden="true"
      className="ico"
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.4"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {iconShapes[name]}
    </svg>
  );
}
