/**
 * Turns scores that only put things in order into qualities that can be added up with the ones of other things: how
 * many of its kind each one is better than, from 0 to 100. The one in the middle has 50, whatever its kind is.
 *
 * @param scores the scores of all the things of one kind that a city offers.
 * @returns what gives the quality of each, by its score.
 */
export function qualityAmong(scores: readonly number[]): (score: number) => number {
  return score => {
    const worse = scores.filter(other => other < score).length;
    const equal = scores.filter(other => other === score).length;

    return Math.round((100 * (worse + equal / 2)) / scores.length);
  };
}
