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

  &:hover {
    background-color: var(--ussr);
    color: var(--alt-text);
  }

  background-color: ${({ $active }) =>
    $active ? "var(--usa)" : "var(--bg-card)"};

  color: ${({ $active }) =>
    $active ? "var(--alt-text)" : "var(--primary-text)"};

  border-right: 1px solid var(--border);

  transition:
    background-color 0.2s ease,
    box-shadow 0.2s ease,
    transform 0.2s ease;
`;

export const TabContainer = styled.div`
  display: inline-flex;
  align-self: flex-start;
  white-space: nowrap;

  border-radius: 8px;
  border: 1px solid var(--border);
  background-color: var(--bg-card);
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
        borderColor: isOver ? '#22c55e' : '#e5e7eb',
        background: isOver ? '#dcfce7' : '#f9fafb',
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
      <div
        ref={setNodeRef}
        onDoubleClick={(e) => isAdmin && onSetWinner(e)}
        {...(disabled ? {} : listeners)}
        {...attributes}
        style={{
          ...playerStyle,
          opacity: isDragging ? 0.5 : 1,
          cursor: disabled ? 'default' : 'grab',
          position: 'relative'
        }}
      >
        {player.seed && <span >{player.seed}</span>}
        {player.userName}
      </div>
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
    <div style={containerStyle}>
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
          <span style={{ color: '#9ca3af', fontSize: '8px' }}>{disabled ? '' : ''}</span>
        )}
      </Square>
    </div>
  );
};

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
  const bracketEntries = bracketFull?.entries ?? [];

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
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100%', padding: '40px' }}>
        <span>Loading tournaments...</span>
      </div>
    );
  }

  if (!playoffTournaments || playoffTournaments.length === 0) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100%', padding: '40px', color: '#6b7280' }}>
        <span>No playoff tournaments available</span>
      </div>
    );
  }

  if (isError && selectedTournamentId) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100%', padding: '40px', color: '#ef4444' }}>
        <span>Error loading bracket: {error?.message || 'Unknown error'}</span>
      </div>
    );
  }

  if (!selectedTournamentId) return null

  return (
    <>
      <div style={toolbarStyle}>
          {/* Parent tournament dropdown */}
          {parentGroups.length > 0 && (
            <select
              value={selectedParentId ?? ''}
              onChange={(e) => setSelectedParentId(Number(e.target.value))}
              style={parentSelectStyle}
            >
              {parentGroups.map(group => (
                <option key={group.parentId} value={group.parentId}>
                  {group.parentName}
                </option>
              ))}
            </select>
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
            <div style={{ display: 'flex', flexDirection: 'row', gap: '4px'}}>
              <button
                onClick={handleSaveBracket}
                disabled={saveBracketMutation?.isPending || !selectedTournamentId}
                style={saveButtonStyle}
              >
                {saveBracketMutation?.isPending ? 'Saving...' : 'Save Bracket'}
              </button>

              <button
                onClick={handleUpdateBracket}
                disabled={updateBracketMutation?.isPending || !selectedTournamentId}
                style={updateButtonStyle}
              >
                {updateBracketMutation?.isPending ? 'Updating...' : 'Update Bracket'}
              </button>

              <label style={checkboxLabelStyle}>
                <input
                  type="checkbox"
                  checked={copyMode}
                  onChange={(e) => setCopyMode(e.target.checked)}
                  style={checkboxStyle}
                />
                Copy Mode
              </label>

              <input
                type='file'
                accept=".csv"
                onChange={handleFileUpload}
                disabled={saveBracketMutation?.isPending}
                style={saveButtonStyle}
              />
            </div>
          )}
      </div>
      {(isLoading && selectedTournamentId) ?
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100%', padding: '40px' }}>
          <Spinner />
        </div> :
      <DndContext sensors={sensors} onDragStart={handleDragStart} onDragEnd={handleDragEnd}>

        <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>

          <div id="root-container" style={mainContainerStyle}>
            {isAdmin && <PlayerPoolDroppable playerPool={playerPool} />}
            <div ref={canvasRef} style={viewportStyle}>
              {columns.map((col) => (
                <div key={col.title} style={columnStyle}>
                  <div style={headerStyle}>
                    <span>{col.title}</span>
                    {col.subtitle && (
                      <>
                        <br/>
                        <span>{col.subtitle}</span>
                      </>
                    )}
                  </div>
                  <div style={roundFlexStyle}>
                    {groupIntoPairs(col.ids).map((pair, matchIndex) => {
                      const id=`${idMatchContainer}-${col.key}-${matchIndex}`

                      return (
                        <MatchContainer key={id} id={id}>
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
                  </div>
                </div>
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
            </div>
          </div>
        </div>
        <DragOverlay>
          {activePlayer ? (
            <div style={dragOverlayStyle}>{activePlayer.userName}</div>
          ) : null}
        </DragOverlay>
      </DndContext>}
    </>
  );
};

// --- STYLES ---
const toolbarStyle: React.CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  padding: '12px 20px',
  borderBottom: '1px solid #e5e7eb',
  backgroundColor: '#f9fafb',
  gap: '12px',
  overflow: 'scroll'
};

const parentSelectStyle: React.CSSProperties = {
  padding: '8px 12px',
  borderRadius: '6px',
  border: '1px solid #d1d5db',
  backgroundColor: '#fff',
  fontSize: '14px',
  fontWeight: 500,
  cursor: 'pointer',
};

const saveButtonStyle: React.CSSProperties = {
  padding: '8px 16px',
  backgroundColor: '#3b82f6',
  color: '#fff',
  border: 'none',
  borderRadius: '6px',
  fontSize: '14px',
  fontWeight: 500,
  cursor: 'pointer',
};

const updateButtonStyle: React.CSSProperties = {
  padding: '8px 16px',
  backgroundColor: '#f59e0b',
  color: '#fff',
  border: 'none',
  borderRadius: '6px',
  fontSize: '14px',
  fontWeight: 500,
  cursor: 'pointer',
};

const checkboxLabelStyle: React.CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  gap: '6px',
  fontSize: '14px',
  color: '#374151',
  cursor: 'pointer',
};

const checkboxStyle: React.CSSProperties = {
  width: '16px',
  height: '16px',
  cursor: 'pointer',
};

const mainContainerStyle: React.CSSProperties = {
  display: 'flex',
  position: 'relative',
  flexDirection: 'row',
  backgroundColor: '#fff',
  height: FIXED_HEIGHT,
  minHeight: FIXED_HEIGHT,
  maxHeight: FIXED_HEIGHT,
  overflow: 'auto',
};

const viewportStyle: React.CSSProperties = {
  display: 'flex',
  width: FIXED_WIDTH,
  height: FIXED_HEIGHT,
  minWidth: FIXED_WIDTH,
  minHeight: FIXED_HEIGHT,
  padding: '20px',
  gap: '80px',
  alignItems: 'center',
  backgroundColor: '#fff',
};

const columnStyle: React.CSSProperties = {
  display: 'flex',
  flexDirection: 'column',
  height: '100%',
};

const roundFlexStyle: React.CSSProperties = {
  display: 'flex',
  flexDirection: 'column',
  minWidth: '200px',
  flexGrow: 1,
  justifyContent: 'space-evenly',
};

interface MatchContainerProps {
  id: string;
  children: React.ReactNode;
}

const MatchContainer: React.FC<MatchContainerProps> = ({ id, children }) => {
  return (
    <div
      id={id}
      className="match-container"
    >
      {children}
    </div>
  );
};

const containerStyle: React.CSSProperties = {
  position: 'relative',
  width: '100%',
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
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

const headerStyle: React.CSSProperties = {
  fontSize: '11px',
  fontWeight: 'bold',
  textAlign: 'center',
  marginBottom: '10px',
  color: '#374151',
};

const playerStyle: React.CSSProperties = {
  width: '100%',
  height: '100%',
  display: 'flex',
  alignItems: 'center',
  fontSize: '12px',
  fontWeight: 500,
  gap: '4px',
};

const dragOverlayStyle: React.CSSProperties = {
  padding: '8px 16px',
  backgroundColor: '#3b82f6',
  color: '#fff',
  borderRadius: '6px',
  fontSize: '11px',
  fontWeight: 600,
  boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
};

export type { Player };
export default Bracket;
