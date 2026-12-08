import React from "react";
import styled from "styled-components";
import { useAutocompleteState } from "../AutocompleteContext";

export const i18ns = {
  noResults: {
    en: "No Results Were Found.",
    de: "Leider haben wir zu Ihrer Suche keine passenden Ergebnisse gefunden.",
  },
};

const RelativeContainer = styled.div`
  position: relative;
  z-index: 200;
`;

const ListContainer = styled.div`
  border-radius: 8px;
  background-color: var(--bg-card);
  outline: 0;
  z-index: 200;
  border: 1px solid var(--border);
  max-height: 300px;
  overflow-y: auto;
  width: 100%;
  display: block;
  position: absolute;
  top: 0;
  left: 0;
  box-shadow: var(--shadow-soft);
`;

interface AutocompleteListProps {
  children: React.ReactNode;
  noResultsCustomText?: string;
  css?: React.CSSProperties;
  [key: string]: any;
}

const AutocompleteList: React.FC<AutocompleteListProps> = ({ children, noResultsCustomText, css, ...rest }) => {
  const { isOpen, getMenuProps } = useAutocompleteState();

  if (!isOpen) return null;

  return (
    <RelativeContainer>
      <ListContainer {...(getMenuProps ? getMenuProps({ isOpen }) : {})} style={css} {...rest}>
        {children}
      </ListContainer>
    </RelativeContainer>
  );
};

export { AutocompleteList };
