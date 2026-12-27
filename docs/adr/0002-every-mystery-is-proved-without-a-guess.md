# Every mystery colouring is proved solvable without a guess

A mystery colouring is only offered once a solver has filled it by certain steps alone, starting from its clues. A step is certain when a zone has a single colour left, or when a colour has just enough places left for what its pot holds. Such a level has one solution only, which is the picture. This extends [ADR 0001](0001-every-level-is-proved-solvable.md) to a mode where a player cannot get stuck, but could be left with nothing to reason on.

When the solver fails, the level gets more clues. This always ends: a picture whose zones are all clues has nothing left to deduce.

## Considered Options

- A single solution, however hard to find: slightly fewer clues, but some levels would call for trial and error, which does not suit a calm game.
- Repainting wrongly coloured zones from pots of limited content, closer to the belt: simulated on the 360 pictures of the album, playing at random almost always won the median picture.
