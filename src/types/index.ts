export interface Point {
    x: number,
    y: number
  }

export interface Section {
    id: string,
    parentId: string | null,
    children: string[],
    content: Content[],
    position: Point,
    zIndex: number;
  }
  
  export type Content =
    | { type: "text"; value: string }
    | { type: "emoji"; value: string }
    | { type: "image"; src: string }
    | { type: "video"; src: string }
    | { type: "drawing"; path: Point[] }
  
  export interface Space {
    id: string
    rootSections: string[]
  }
  