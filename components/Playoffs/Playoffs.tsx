'use client'
import React, { useState, useMemo, useEffect, useRef, useLayoutEffect, useCallback } from 'react';
import Papa from "papaparse";
import {
  DndContext,
  DragOverlay,
  useDraggable,
  useDroppable,
  DragStartEvent,
  DragEndEvent,
  PointerSensor,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import { Spinner } from "@radix-ui/themes";
import { useSavePlayoffBracket, useUpdatePlayoffBracket, usePlayoffBracket, useAllPlayoffs, useSetPlayoffWinner } from '../../hooks/usePlayoffs';
import { PlayoffEntryDto, PlayoffTournament, BracketConfig } from '../../services/playoffs.service';
import { useIsAuthenticated } from '../../hooks/useAuth';
import { userRoles } from '../../utils/constants';
import styled from 'styled-components';
import { Flex } from 'components/Atoms';
import { Button } from 'components/Button';
import { Checkbox } from 'components/Checkbox';
import DropdownMenu from 'components/DropdownMenu';
import { DropdownItemType } from 'types/types';

 export interface Player {
   id?: number;
   userName: string | null;
   userId: number | null;
   playoffSquare?: string;
   playoffName?: string;
   seed: number;
   nextSquare: string | null;
   winnerUserId?: number | null;
 }

 interface TabButtonProps {
  $active?: boolean;
}

 export const TabButton = styled.button<TabButtonProps>`
  padding: 10px 18px;
  border: none;
  border-radius: 0;
  cursor: pointer;

  font-size: 14px;
  font-weight: 600;

  background-color: ${({ $active }) =>
    $active ? "var(--usa)" : "var(--bg-card)"};

  color: ${({ $active }) =>
    $active ? "var(--alt-text)" : "var(--primary-text)"};

  border-right: 1px solid var(--border);

  transition:
    background-color 0.2s ease,
    box-shadow 0.2s ease,
    transform 0.2s ease;

  &:hover {
    background-color: ${({ $active }) =>
      $active ? "var(--usa)" : "var(--ussr)"};
    color: var(--alt-text);
  }

  &:focus-visible {
    outline: 2px solid var(--usa);
    outline-offset: 2px;
  }
`;

export const TabContainer = styled.div`
  display: inline-flex;
  align-self: flex-start;
  white-space: nowrap;
  border-radius: 8px;
  border: 1px solid var(--border);
  background-color: var(--bg-card);
  overflow: hidden;
`;

const FIXED_WIDTH = "1512px"
const FIXED_HEIGHT = "1395px"

 const containerId = 'root-container'

const PoolPlayer: React.FC<{ player: Player; disabled?: boolean }> = ({ player, disabled }) => {
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({
    id: `pool-${player.userId}`,
    data: { player, fromSlot: 'pool' },
    disabled,
  });

  return (
    <div
      ref={setNodeRef}
      {...(disabled ? {} : listeners)}
      {...attributes}
      style={{
        opacity: isDragging ? 0.5 : 1,
        cursor: disabled ? 'default' : 'grab',
      }}
    >
      {player.userName}
    </div>
  );
};

const PlayerPoolDroppable: React.FC<{ playerPool: Player[] }> = ({ playerPool }) => {
  const { setNodeRef, isOver } = useDroppable({ id: 'pool' });

  return (
    <div
      ref={setNodeRef}
      style={{
        borderColor: isOver ? '#22c55e' : 'var(--border)',
        background: isOver ? '#dcfce7' : 'var(--bg-card)',
      }}
    >
      <div >Player Pool ({playerPool.length})</div>
      <div >
        {playerPool.map((player) => (
          <PoolPlayer key={player.userId} player={player} />
        ))}
        {playerPool.length === 0 && (
          <span style={{ color: '#9ca3af', fontSize: '11px' }}>All players assigned</span>
        )}
      </div>
    </div>
  );
};

const DraggablePlayer: React.FC<{
  player: Player;
  slotId: string;
  isAdmin: boolean;
  disabled?: boolean;
  onSetWinner: Function;
  isSettingWinner?: boolean;
}> = ({ player, slotId, disabled, isAdmin, onSetWinner, isSettingWinner }) => {
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({
    id: `player-${player.userId}`,
    data: { player, fromSlot: slotId },
    disabled,
  });

  return (
      <PlayerStyle
        ref={setNodeRef}
        onDoubleClick={(e) => isAdmin && onSetWinner(e)}
        {...(disabled ? {} : listeners)}
        {...attributes}
        style={{
          opacity: isDragging ? 0.5 : 1,
          cursor: disabled ? 'default' : 'grab',
          position: 'relative'
        }}
      >
        {player.seed && <span>{player.seed}</span>}
        {player.userName}
      </PlayerStyle>
  );
};

const DroppableSlot: React.FC<{
  id: string;
  player: Player | undefined;
  onAdvance: (id: string) => void;
  isAdmin: boolean;
  isOdd: boolean;
  disabled?: boolean;
  onSetWinner?: (id: number) => void;
  isSettingWinner?: boolean;
}> = ({ id, player, onAdvance, isOdd, isAdmin, disabled, onSetWinner, isSettingWinner }) => {
  const { isOver, setNodeRef } = useDroppable({
    id: id,
    disabled,
  });

    const handleSetWinner = (e: React.MouseEvent) => {
      e.stopPropagation();
      if (player && player.id && onSetWinner) {
        onSetWinner(player.id);
      }
    };

  return (
    <SlotContainer>
      <Square
        ref={setNodeRef}
        onDoubleClick={() => !disabled && player && onAdvance(id)}
        isOver={isOver}
        isOdd={isOdd}
        player={player}
      >
        {player ? (
          <DraggablePlayer player={player} isAdmin={isAdmin} slotId={id} disabled={disabled} onSetWinner={handleSetWinner} isSettingWinner={isSettingWinner} />
        ) : (
          <span style={{ color: 'var(--muted-text)', fontSize: '8px' }}>{disabled ? '' : ''}</span>
        )}
      </Square>
    </SlotContainer>
  );
};

const EMPTY_ENTRIES: PlayoffEntryDto[] = [];

const parseBracketData = (entries: PlayoffEntryDto[]): Record<string, Player | undefined> => {
  const bracket: Record<string, Player | undefined> = {};

  for (const entry of entries) {
      bracket[entry.playoffSquare] = {
        id: entry.id,
        userId: entry.userId,
        userName: entry.userName,
        seed: entry.seed,
        nextSquare: entry.nextSquare,
        playoffSquare: entry.playoffSquare,
        winnerUserId: entry.winnerUserId,
      };
  }

  return bracket;
};

const BracketLink = ({ startId, endId, redrawCounter }) => {
  const [path, setPath] = React.useState("");
  const drawLines = useCallback(() => {
    const startEl = document.getElementById(startId);
    const endEl = document.getElementById(endId);
    const parentEl = document.getElementById(containerId);

    if (startEl && endEl && parentEl) {
      const start = startEl.getBoundingClientRect();
      const end = endEl.getBoundingClientRect();
      const parent = parentEl.getBoundingClientRect();

      const x1 = start.right - parent.left;
      const y1 = (start.top + start.height / 2) - parent.top;
      const x2 = end.left - parent.left;
      const y2 = (end.top + end.height / 2) - parent.top;

      const midX = x1 + (x2 - x1) / 2;
      setPath(`M ${x1} ${y1} L ${midX} ${y1} L ${midX} ${y2} L ${x2} ${y2}`);
    }
  }, [startId, endId]);

  useLayoutEffect(() => {
    drawLines();
  }, [drawLines, redrawCounter]);

  return (
    <path d={path} stroke="#9ca3af" strokeWidth="2" fill="none" />
  );
};

interface ColumnDef {
  title: string;
  key: string;
  subtitle?: string;
  ids: string[];
}

const Bracket: React.FC = () => {
  const [activePlayer, setActivePlayer] = useState<Player | null>(null);
  const [selectedParentId, setSelectedParentId] = useState<number | null>(null);
  const [selectedTournamentId, setSelectedTournamentId] = useState<number | null>(null);
  const [copyMode, setCopyMode] = useState<boolean>(true);
  const [playerPool, setPlayerPool] = useState<Player[]>([]);
  const [redrawCounter, setRedrawCounter] = useState(0);
  const canvasRef = useRef(null);

  const { user } = useIsAuthenticated();
  const isAdmin = user?.role === userRoles.ADMIN || user?.role === userRoles.SUPERADMIN;
  const saveBracketMutation = useSavePlayoffBracket();
  const updateBracketMutation = useUpdatePlayoffBracket();
  const setWinnerMutation = useSetPlayoffWinner();
  const { data: playoffTournaments, isLoading: loadingTournaments } = useAllPlayoffs();
  const { data: bracketFull, isLoading, isError, error } = usePlayoffBracket(selectedTournamentId ?? 0);

  const bracketConfig = bracketFull?.config ?? null;
  const bracketEntries = bracketFull?.entries ?? EMPTY_ENTRIES;

  // Group tournaments by parent
  const parentGroups = useMemo(() => {
    if (!playoffTournaments) return [];
    const map = new Map<number, { parentId: number; parentName: string; children: PlayoffTournament[] }>();
    for (const t of playoffTournaments) {
      const pid = t.parentTournamentId ?? t.id;
      const pname = t.parentTournamentName ?? t.name;
      if (!map.has(pid)) {
        map.set(pid, { parentId: pid, parentName: pname, children: [] });
      }
      map.get(pid)!.children.push(t);
    }
    return Array.from(map.values());
  }, [playoffTournaments]);

  // Auto-select first parent and first playoff when data loads
  useEffect(() => {
    if (parentGroups.length > 0 && selectedParentId === null) {
      setSelectedParentId(parentGroups[0].parentId);
    }
  }, [parentGroups, selectedParentId]);

  const currentGroup = useMemo(() => {
    return parentGroups.find(g => g.parentId === selectedParentId) ?? null;
  }, [parentGroups, selectedParentId]);

  const parentDropdownItems: DropdownItemType[] = useMemo(() => {
    return parentGroups.map(g => ({ value: String(g.parentId), text: g.parentName }));
  }, [parentGroups]);

  // Auto-select first playoff when parent changes
  useEffect(() => {
    if (currentGroup && currentGroup.children.length > 0) {
      setSelectedTournamentId(currentGroup.children[0].id);
    }
  }, [currentGroup]);

  // Reset bracket state when switching tournaments
  useEffect(() => {
    setBracket({});
  }, [selectedTournamentId]);

  const initialBracket = useMemo(() => {
    return parseBracketData(bracketEntries);
  }, [bracketEntries]);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 5,
      },
    })
  );

  // Build columns dynamically from bracket config
  const columns = useMemo((): ColumnDef[] => {
    if (!bracketConfig) return [];
    return bracketConfig.rounds.map(round => ({
      title: round.title,
      key: round.key,
      subtitle: round.subtitle,
      ids: round.slotIds,
    }));
  }, [bracketConfig]);

  // Derive connections from nextSquare data
  const connections = useMemo(() => {
    if (!bracketConfig) return [];
    const slotToMatchContainer = new Map<string, string>();
    const prefix = bracketConfig.matchContainerPrefix;

    for (const round of bracketConfig.rounds) {
      const pairs: string[][] = [];
      for (let i = 0; i < round.slotIds.length; i += 2) {
        pairs.push(round.slotIds.slice(i, i + 2));
      }
      pairs.forEach((pair, matchIndex) => {
        const containerId = `${prefix}-${round.key}-${matchIndex}`;
        for (const slotId of pair) {
          slotToMatchContainer.set(slotId, containerId);
        }
      });
    }

    const result: { from: string; to: string }[] = [];
    for (const entry of bracketEntries) {
      if (entry.nextSquare && entry.playoffSquare) {
        const fromContainer = slotToMatchContainer.get(entry.playoffSquare);
        const toContainer = slotToMatchContainer.get(entry.nextSquare);
        if (fromContainer && toContainer && fromContainer !== toContainer) {
          const link = { from: fromContainer, to: toContainer };
          if (!result.some(l => l.from === link.from && l.to === link.to)) {
            result.push(link);
          }
        }
      }
    }
    return result;
  }, [bracketConfig, bracketEntries]);

  const idMatchContainer = bracketConfig?.matchContainerPrefix ?? 'match';
  const offsets = bracketConfig?.offsets ?? {};

  const buildPayload = (bracketState: Record<string, Player | undefined>): PlayoffEntryDto[] => {
    if (!selectedTournamentId) return [];
    return Object.entries(bracketState).map(([playoffSquare, player]) => ({
      id: player?.id,
      tournamentId: selectedTournamentId,
      playoffSquare,
      nextSquare: player?.nextSquare ?? null,
      userId: player?.userId ?? null,
      userName: player?.userName ?? null,
      seed: player?.seed ?? null,
      winnerUserId: player?.winnerUserId ?? null,
    }));
  };

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      complete: (results: { data: Array<{ userId?: string; userName?: string; seed?: string }> }) => {
        const players: Player[] = results.data.map((row) => ({
          userId: row.userId ? Number(row.userId) : null,
          userName: row.userName || null,
          seed: row.seed ? Number(row.seed) : 99,
          playoffSquare: undefined,
          playoffName: undefined,
          nextSquare: null,
        }));
        setPlayerPool(players);
      },
      error: (err: { message: string }) => {
        console.error("CSV upload error:", err.message);
      },
    });
  };

  const handleSaveBracket = () => {
    const payload = buildPayload(bracket);
    console.log('Saving bracket payload:', payload);
    saveBracketMutation.mutate(payload);
  };

  const handleUpdateBracket = () => {
    const payload = buildPayload(bracket);
    console.log('Updating bracket payload:', payload);
    updateBracketMutation.mutate(payload);
  };

  const handleSetWinner = (id: number) => {
    setWinnerMutation.mutate({ id, tournamentId: selectedTournamentId });
  };

  const [bracket, setBracket] = useState<Record<string, Player | undefined>>({});

  useEffect(() => setBracket(initialBracket), [initialBracket]);

  const advance = (id: string) => {
    const slot = bracket[id];
    if (slot?.nextSquare && slot.userId) {
      const nextId = slot.nextSquare;
      setBracket((prev) => ({
        ...prev,
        [nextId]: {
          nextSquare: prev[nextId]?.nextSquare ?? null,
          userName: slot.userName,
          userId: slot.userId,
          playoffName: slot.playoffName,
          seed: slot.seed,
          playoffSquare: nextId,
        },
      }));
    }
  };

  const handleDragStart = (event: DragStartEvent) => {
    const { player } = event.active.data.current as { player: Player };
    setActivePlayer(player);
  };

  const clearSlot = (slotId: string, prev: Record<string, Player | undefined>): Player => ({
    id: prev[slotId]?.id,
    nextSquare: prev[slotId]?.nextSquare ?? null,
    userName: null,
    userId: null,
    seed: 99,
  });

  const fillSlot = (slotId: string, player: Player, prev: Record<string, Player | undefined>): Player => ({
    ...player,
    id: prev[slotId]?.id,
    nextSquare: prev[slotId]?.nextSquare ?? null,
    playoffSquare: slotId,
    winnerUserId: null
  });

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    setActivePlayer(null);

    if (!over) return;

    const { player, fromSlot } = active.data.current as { player: Player; fromSlot: string };
    const toSlot = over.id as string;

    if (fromSlot === toSlot) return;

    if (fromSlot === 'pool') {
      setBracket((prev) => ({
        ...prev,
        [toSlot]: fillSlot(toSlot, player, prev),
      }));
    } else if (toSlot === 'pool') {
      if (!copyMode) {
        setBracket((prev) => ({ ...prev, [fromSlot]: clearSlot(fromSlot, prev) }));
      }
    } else {
      const existingSlot = bracket[toSlot];
      const hasExistingPlayer = !!existingSlot?.userId;

      if (copyMode) {
        setBracket((prev) => ({
          ...prev,
          [toSlot]: fillSlot(toSlot, player, prev),
        }));
      } else {
        setBracket((prev) => ({
          ...prev,
          [fromSlot]: hasExistingPlayer ? fillSlot(fromSlot, existingSlot, prev) : clearSlot(fromSlot, prev),
          [toSlot]: fillSlot(toSlot, player, prev),
        }));
      }
    }

    setRedrawCounter(c => c + 1);
  };

  const groupIntoPairs = (ids: string[]): string[][] => {
    const pairs: string[][] = [];
    for (let i = 0; i < ids.length; i += 2) {
      pairs.push(ids.slice(i, i + 2));
    }
    return pairs;
  };

  const [isHydrated, setIsHydrated] = useState(false);

  useEffect(() => {
    setIsHydrated(true);
  }, []);

  if (loadingTournaments) {
    return (
      <CenteredMessage>
        <span>Loading tournaments...</span>
      </CenteredMessage>
    );
  }

  if (!playoffTournaments || playoffTournaments.length === 0) {
    return (
      <CenteredMessage $color="var(--muted-text)">
        <span>No playoff tournaments available</span>
      </CenteredMessage>
    );
  }

  if (isError && selectedTournamentId) {
    return (
      <CenteredMessage $color="var(--ussr)">
        <span>Error loading bracket: {error?.message || 'Unknown error'}</span>
      </CenteredMessage>
    );
  }

  if (!selectedTournamentId) return null

  return (
    <>
      <Toolbar>
          {/* Parent tournament dropdown */}
          {parentGroups.length > 0 && (
            <DropdownMenu
              items={parentDropdownItems}
              selectedItem={String(selectedParentId ?? '')}
              onSelect={(value) => setSelectedParentId(Number(value))}
              width="250px"
            />
          )}

          {/* Playoff tabs */}
          {currentGroup && currentGroup.children.length > 0 && (
            <TabContainer>
              {currentGroup.children.map((tournament) => (
                <TabButton
                  key={tournament.id}
                  $active={selectedTournamentId === tournament.id}
                  onClick={() => setSelectedTournamentId(tournament.id)}
                >
                  {tournament.name}
                </TabButton>
              ))}
            </TabContainer>
          )}

          {/* Admin-only controls */}
          {isAdmin && (
            <Flex style={{ alignItems: 'center', gap: '4px' }}>
              <Button
                onClick={handleSaveBracket}
                disabled={saveBracketMutation?.isPending || !selectedTournamentId}
              >
                {saveBracketMutation?.isPending ? 'Saving...' : 'Save Bracket'}
              </Button>

              <Button
                onClick={handleUpdateBracket}
                disabled={updateBracketMutation?.isPending || !selectedTournamentId}
              >
                {updateBracketMutation?.isPending ? 'Updating...' : 'Update Bracket'}
              </Button>

              <Checkbox
                checked={copyMode}
                text="Copy Mode"
                onCheckedChange={setCopyMode}
              />

              <FileInputLabel>
                <Button as="label" htmlFor="playoffs-csv-upload" style={{ cursor: 'pointer', marginBottom: 0 }}>
                  Import CSV
                </Button>
                <HiddenFileInput
                  id="playoffs-csv-upload"
                  type="file"
                  accept=".csv"
                  onChange={handleFileUpload}
                  disabled={saveBracketMutation?.isPending}
                />
              </FileInputLabel>
            </Flex>
          )}
      </Toolbar>
      {(isLoading && selectedTournamentId) ?
        <CenteredMessage>
          <Spinner />
        </CenteredMessage> :
      <DndContext sensors={sensors} onDragStart={handleDragStart} onDragEnd={handleDragEnd}>

        <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>

          <MainContainer id="root-container">
            {isAdmin && <PlayerPoolDroppable playerPool={playerPool} />}
            <Viewport ref={canvasRef}>
              {columns.map((col) => (
                <Column key={col.title}>
                  <ColumnHeader>
                    <span>{col.title}</span>
                    {col.subtitle && (
                      <>
                        <br/>
                        <span>{col.subtitle}</span>
                      </>
                    )}
                  </ColumnHeader>
                  <RoundFlex>
                    {groupIntoPairs(col.ids).map((pair, matchIndex) => {
                      const id=`${idMatchContainer}-${col.key}-${matchIndex}`

                      return (
                        <MatchContainer key={id} id={id} style={offsets[id] ? { marginTop: offsets[id] } : undefined}>
                          <Flex style={{ flexDirection: 'column', width: '100%'}}>
                            {pair.map((slotId, i) => (
                              <DroppableSlot
                                key={slotId}
                                id={slotId}
                                isAdmin={isAdmin}
                                player={bracket[slotId]}
                                onSetWinner={handleSetWinner}
                                onAdvance={advance}
                                isOdd={i % 2 !== 0}
                                disabled={!isAdmin}
                                isSettingWinner={setWinnerMutation.isPending}
                              />
                            ))}
                          </Flex>
                        </MatchContainer>
                      );
                    })}
                  </RoundFlex>
                </Column>
              ))}
              {isHydrated && <svg
                style={{
                  position: 'absolute',
                  top: 0, left: 0,
                  width: '2520px', height: '2520px',
                  pointerEvents: 'none'
                }}
              >
                {connections.map((item, id) =>  <BracketLink key={id} startId={item.from} endId={item.to} redrawCounter={redrawCounter} />)}
              </svg>}
            </Viewport>
          </MainContainer>
        </div>
        <DragOverlay>
          {activePlayer ? (
            <DragOverlayBox>{activePlayer.userName}</DragOverlayBox>
          ) : null}
        </DragOverlay>
      </DndContext>}
    </>
  );
};

// --- STYLES ---
const Toolbar = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px 20px;
  border-bottom: 1px solid var(--border);
  background-color: var(--bg-card);
  gap: 12px;
  overflow-x: auto;
`;

const CenteredMessage = styled.div<{ $color?: string }>`
  display: flex;
  justify-content: center;
  align-items: center;
  height: 100%;
  padding: 40px;
  color: ${({ $color }) => $color ?? 'var(--primary-text)'};
`;

const FileInputLabel = styled.div`
  display: inline-flex;
`;

const HiddenFileInput = styled.input`
  display: none;
`;

const MainContainer = styled.div`
  display: flex;
  position: relative;
  flex-direction: row;
  background-color: var(--bg-card);
  height: ${FIXED_HEIGHT};
  min-height: ${FIXED_HEIGHT};
  max-height: ${FIXED_HEIGHT};
  overflow: auto;
`;

const Viewport = styled.div`
  display: flex;
  width: ${FIXED_WIDTH};
  height: ${FIXED_HEIGHT};
  min-width: ${FIXED_WIDTH};
  min-height: ${FIXED_HEIGHT};
  padding: 20px;
  gap: 80px;
  align-items: center;
  background-color: var(--bg-card);
`;

const Column = styled.div`
  display: flex;
  flex-direction: column;
  height: 100%;
`;

const RoundFlex = styled.div`
  display: flex;
  flex-direction: column;
  min-width: 200px;
  flex-grow: 1;
  justify-content: space-evenly;
`;

const ColumnHeader = styled.div`
  font-size: 11px;
  font-weight: bold;
  text-align: center;
  margin-bottom: 10px;
  color: var(--primary-text);
`;

const PlayerStyle = styled.div`
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  font-size: 12px;
  font-weight: 500;
  gap: 4px;
`;

const DragOverlayBox = styled.div`
  padding: 8px 16px;
  background-color: var(--usa);
  color: var(--alt-text);
  border-radius: 6px;
  font-size: 11px;
  font-weight: 600;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
`;

const SlotContainer = styled.div`
  position: relative;
  width: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
`;

interface MatchContainerProps {
  id: string;
  children: React.ReactNode;
  style?: React.CSSProperties;
}

const MatchContainer: React.FC<MatchContainerProps> = ({ id, children, style }) => {
  return (
    <div
      id={id}
      className="match-container"
      style={style}
    >
      {children}
    </div>
  );
};

interface SquareProps {
  isOver: boolean;
  isOdd: boolean;
  player: Player | undefined;
  children: React.ReactNode;
  onDoubleClick?: () => void;
}

const Square = React.forwardRef<HTMLDivElement, SquareProps>(
  ({ isOver, isOdd: _isOdd, player, children, onDoubleClick }, ref) => {
    const classNames = ['square'];
    if (player) classNames.push('square--has-player');
    if (isOver) classNames.push('square--is-over');
    if (player?.winnerUserId) classNames.push('square--victory')

    return (
      <div
        ref={ref}
        className={classNames.join(' ')}
        onDoubleClick={() => {
          onDoubleClick?.()
          classNames.push('square--victory')
        }}
      >
        {children}
      </div>
    );
  }
)
Square.displayName='Square'

export type { Player };
export default Bracket;
