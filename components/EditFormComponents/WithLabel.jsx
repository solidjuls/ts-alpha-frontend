import { Box } from "components/Atoms";
import { Label } from "components/Label";

const cssFlexTextComponent = {
  display: "flex",
  flexDirection: "column",
};
const cssLabel = { marginBottom: 8, marginRight: 15};

const WithLabel = ({ labelText, children }) => {
  return (
    <Box css={cssFlexTextComponent}>
      <Label htmlFor="dropdown" css={cssLabel}>
        {labelText}
      </Label>
      {children}
    </Box>
  );
};

export default WithLabel;
