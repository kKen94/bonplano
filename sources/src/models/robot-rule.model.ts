/** A line of a robots.txt, such as "Disallow: /search". */
export interface RobotRule {
  readonly allows: boolean;
  readonly path: string;
}
