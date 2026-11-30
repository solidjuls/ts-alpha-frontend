import styled from "styled-components";
import flagSvgMap from "./flagSvgMap";

type FlagIconProps = {
  code: string;
};

const FlagContainer = styled.div`
  margin-left: 4px;
  margin-right: 4px;
  display: inline-flex;
  align-items: center;
  box-shadow: rgba(0, 0, 0, 0.1) 0px 0px 0px 1px;
  width: 24px;
  height: 16px;
  overflow: hidden;
`;

const FlagIcon: React.FC<FlagIconProps> = ({ code }) => {
  const svgContent = flagSvgMap[code?.toUpperCase()];

  if (!svgContent) {
    return (
      <FlagContainer>
        <img src={`/flags/${code}.png`} alt={code} width={24} height={16} />
      </FlagContainer>
    );
  }

  return (
    <FlagContainer
      dangerouslySetInnerHTML={{ __html: svgContent }}
      aria-label={code}
    />
  );
};

export { FlagIcon };
