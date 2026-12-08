import styled from "styled-components";
import Text from "components/Text";
import { Input, PasswordInput } from "components/Input";
import { Button } from "components/Button";

export const PageShell = styled.div`
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: flex-start;
  padding: 24px 16px;
  background: transparent;
`;

export const Card = styled.div`
  width: 100%;

  background-color: var(--bg-card);
  border: 1px solid var(--border);
  border-radius: 12px;
  box-shadow: var(--shadow-soft);

  padding: 20px;

  @media (min-width: 520px) {
    padding: 28px;
  }
`;

export const Header = styled.div`
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-bottom: 16px;
`;

export const Title = styled.h2`
  margin: 0;
  color: var(--primary-text);
`;

export const Subtitle = styled(Text)`
  color: var(--primary-text);
  opacity: 0.9;
`;

export const Form = styled.form`
  display: flex;
  flex-direction: column;
  gap: 14px;
`;

export const Row = styled.div`
  display: grid;
  grid-template-columns: 1fr;
  gap: 14px;

  @media (min-width: 520px) {
    grid-template-columns: 1fr 1fr;
  }
`;

export const Field = styled.div`
  width: 100%;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 6px;
`;

export const StyledInput = styled(Input)`
  width: 100%;
  color: var(--primary-text);
  background-color: var(--bg-color);
  min-width: 0;
  border-color: var(--border);
`;

export const StyledPasswordInput = styled(PasswordInput)`
  width: 100%;
  color: var(--primary-text);
  min-width: 0;
`;

export const HelpText = styled.div`
  font-size: 12px;
  line-height: 1.4;
  color: var(--primary-text);
  opacity: 0.85;
`;

export const ErrorText = styled(Text)`
  color: red;
  font-size: 14px;
`;

export const SuccessText = styled(Text)`
  color: green;
  text-align: center;
`;

export const SubmitButton = styled(Button)`
  width: 100%;
`;

export const ButtonRow = styled.div`
  display: flex;
  gap: 10px;
`;

export const Divider = styled.hr`
  border: none;
  border-top: 1px solid var(--border);
  margin: 20px 0;
`;

export const PasswordLabel = styled.label`
  font-size: 15px;
  font-weight: 500;
  color: var(--primary-text);
  user-select: none;
`;

export const PasswordField = styled.input`
  all: unset;
  box-sizing: border-box;
  width: 100%;
  min-width: 0;
  font-family: var(--font-body);
  font-size: 15px;
  color: var(--primary-text);
  background-color: var(--bg-card);
  border: 1px solid var(--border);
  border-radius: 8px;
  padding: 0 10px;
  height: 35px;

  &:focus-visible {
    outline: 2px solid var(--usa);
    outline-offset: 2px;
  }
`;
