export const isWhitespace = (character: any) => {
  var whiteSpace = false;
  if (character == ' ' || character == '\t' || character == '\n') {
    whiteSpace = true;
  }
  return whiteSpace;
};
