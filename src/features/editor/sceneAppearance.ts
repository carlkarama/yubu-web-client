import type { Style } from '../documents/domain/document';
import type { Appearance } from '../appearance/appearance';
export function displayTextColor(color: string, appearance: Appearance) {
  return appearance === 'dark' && ['#26324b', '#25314b'].includes(color.toLowerCase())
    ? '#edf2fb'
    : color;
}
export function displayStyle(style: Style, appearance: Appearance, unfilled: boolean): Style {
  return unfilled
    ? {
        ...style,
        textColor: displayTextColor(style.textColor, appearance),
        stroke:
          appearance === 'dark' && style.stroke.toLowerCase() === '#747c91'
            ? '#bbc7dc'
            : style.stroke,
      }
    : style;
}
