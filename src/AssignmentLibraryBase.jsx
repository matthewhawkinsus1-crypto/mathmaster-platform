import { useEffect, useId, useMemo, useState } from 'react';
import Dialog from './ui/Dialog.jsx';
import { useEscapeThatAsks } from './ui/escapeAsksFirst.js';
import {
  UNCATEGORIZED,
  assignmentFolderMatches,
  getFolderChildren,
  getFolderLabel,
  normalizeFolderPath,
  titleOrFolderMatches,
} from './assignmentFolders';
import { SMART_VIEWS, matchesSmartView } from './assignmentSmartViews';
import { getAssignmentLifecycle } from './assignmentLifecycle';
import { isAssignmentEligibleForNormalLibrary } from './platform/preflight/assignmentAuthoringState.js';
import {
  contentVersionLabel,
  contentVersionOf,
  groupCurrentLibraryReleases,
  normalizeContentLineage,
} from './platform/assignments/assignmentContentVersion.js';
import { useAssignmentsUnread } from './components/teacher/AssignmentsUnread.jsx';

const dialogOverlayStyle = {
  position: 'fixed',
  inset: 0,
  zIndex: 10000,
  background: 'rgba(32,33,36,0.72)',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  padding: '20px',
};

const dialogCardStyle = {
  width: '100%',
  maxWidth: '440px',
  background: 'var(--mm-surface)',
  borderRadius: '14px',
  boxShadow: '0 24px 70px rgba(0,0,0,0.3)',
  padding: '24px',
  textAlign: 'left',
};

function FolderRow({
  path,
  depth,
  folderPaths,
  selectedFolder,
  onSelect,
  onOpenDialog,
  dragOverFolder,
  onDragOverFolder,
  onDropOnFolder,
  expandedPaths,
  onToggleExpanded,
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const children = getFolderChildren(folderPaths, path);
  const active = selectedFolder === path;
  const isDragOver = dragOverFolder === path;
  const expanded = expandedPaths.has(path);
  return (
    <div>
      <div
        onDragOver={(event) => { event.preventDefault(); onDragOverFolder(path); }}
        onDragLeave={() => onDragOverFolder(null)}
        onDrop={(event) => { event.preventDefault(); onDropOnFolder(path); }}
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '6px',
          padding: '6px 8px',
          marginLeft: `${depth * 16}px`,
          borderRadius: '7px',
          background: isDragOver ? 'var(--mm-success-bg)' : active ? 'var(--mm-primary-soft)' : 'transparent',
          border: isDragOver ? '2px dashed #188038' : '2px solid transparent',
        }}
      >
        <button
          type="button"
          onClick={() => children.length && onToggleExpanded(path)}
          aria-label={children.length ? `${expanded ? 'Collapse' : 'Expand'} ${getFolderLabel(path)}` : undefined}
          style={{ width: 22, minHeight: 24, border: 0, background: 'transparent', color: 'var(--mm-text-muted)', cursor: children.length ? 'pointer' : 'default', padding: 0 }}
        >
          {children.length ? (expanded ? '⌄' : '›') : '·'}
        </button>
        <button
          type="button"
          onClick={() => onSelect(path)}
          style={{
            flex: 1,
            minHeight: 24,
            textAlign: 'left',
            border: 'none',
            background: 'transparent',
            cursor: 'pointer',
            padding: 0,
            fontWeight: active ? 800 : 600,
            color: active ? 'var(--mm-primary)' : 'var(--mm-text)',
            fontSize: 'calc(13 * var(--mm-px))',
          }}
        >
          {getFolderLabel(path)}
        </button>
        {/* Escape closes the actions and puts focus back on their button, and Tab past them closes them (open, they
            covered the next folder's controls); the button says whether they are open, and grows with the text
            instead of cutting its ⋯ (a11y sweep 2026-11-28). */}
        <div
          style={{ position: 'relative' }}
          onKeyDown={(event) => { if (event.key === 'Escape' && menuOpen) { event.stopPropagation(); setMenuOpen(false); event.currentTarget.querySelector('button')?.focus(); } }}
          onBlur={(event) => { if (menuOpen && !event.currentTarget.contains(event.relatedTarget)) setMenuOpen(false); }}
        >
          <button type="button" onClick={() => setMenuOpen((value) => !value)} aria-label={`Folder actions for ${getFolderLabel(path)}`} aria-expanded={menuOpen} title="Folder actions" style={{ fontSize: 'calc(16 * var(--mm-px))', minWidth: 28, minHeight: 28, padding: '0 4px', border: '1px solid var(--mm-border)', borderRadius: '6px', background: 'var(--mm-surface)', color: 'var(--mm-text-muted)', cursor: 'pointer' }}>⋯</button>
          {menuOpen && <div style={{ position: 'absolute', right: 0, top: 31, zIndex: 20, minWidth: 130, padding: 5, border: '1px solid var(--mm-border)', borderRadius: 8, background: 'var(--mm-surface)', boxShadow: '0 8px 22px rgba(0,0,0,.14)' }}>
            <button type="button" onClick={() => { setMenuOpen(false); onOpenDialog({ mode: 'create', parentPath: path, input: `${path}/` }); }} style={{ display: 'block', width: '100%', padding: 7, border: 0, background: 'var(--mm-surface)', textAlign: 'left' }}>New subfolder</button>
            <button type="button" onClick={() => { setMenuOpen(false); onOpenDialog({ mode: 'rename', path, input: path }); }} style={{ display: 'block', width: '100%', padding: 7, border: 0, background: 'var(--mm-surface)', textAlign: 'left' }}>Rename</button>
            <button type="button" onClick={() => { setMenuOpen(false); onOpenDialog({ mode: 'delete', path }); }} style={{ display: 'block', width: '100%', padding: 7, border: 0, background: 'var(--mm-surface)', color: 'var(--mm-danger)', textAlign: 'left' }}>Delete</button>
          </div>}
        </div>
      </div>
      {expanded && children.map((childPath) => (
        <FolderRow
          key={childPath}
          path={childPath}
          depth={depth + 1}
          folderPaths={folderPaths}
          selectedFolder={selectedFolder}
          onSelect={onSelect}
          onOpenDialog={onOpenDialog}
          dragOverFolder={dragOverFolder}
          onDragOverFolder={onDragOverFolder}
          onDropOnFolder={onDropOnFolder}
          expandedPaths={expandedPaths}
          onToggleExpanded={onToggleExpanded}
        />
      ))}
    </div>
  );
}

export default function AssignmentLibrary({
  assignments = [],
  folderPaths = [],
  onCreateFolder,
  onRenameFolder,
  onDeleteFolder,
  onMoveAssignment,
  onAssignAssignment,
  onNavigateToAssignments,
  nowValue = Date.now(),
  classSchedule,
  classes = [],
  // The new teacher view (null in the classic view): the filter is the Assignments screen's own, both ways.
  nv = null,
  extraAction = null,
}) {
  const assignmentsUnread = useAssignmentsUnread();
  const [selectedFolder, setSelectedFolder] = useState(nv?.libraryNavigation?.folder || '');
  const [smartView, setSmartView] = useState(nv?.libraryNavigation?.smartView || '');
  const keepFilter = nv?.setLibraryNavigation;
  useEffect(() => { keepFilter?.(selectedFolder || smartView ? { folder: selectedFolder, smartView } : null); }, [keepFilter, selectedFolder, smartView]);
  const [searchQuery, setSearchQuery] = useState('');
  const [draggedAssignmentId, setDraggedAssignmentId] = useState(null);
  const [dragOverFolder, setDragOverFolder] = useState(null);
  const [folderDialog, setFolderDialog] = useState(null); // { mode, path?, parentPath?, input }
  const [dialogError, setDialogError] = useState(null);
  const folderDialogTitleId = useId();
  const [folderPaneCollapsed, setFolderPaneCollapsed] = useState(() => {
    try { return window.localStorage.getItem('mathmaster:library:folder-pane-collapsed') === 'true'; } catch { return false; }
  });
  const [expandedPaths, setExpandedPaths] = useState(() => {
    try { return new Set(JSON.parse(window.localStorage.getItem('mathmaster:library:expanded-folders') || '[]')); } catch { return new Set(); }
  });
  const [sortMode, setSortMode] = useState('title');
  const [expandedVersionFamilies, setExpandedVersionFamilies] = useState(new Set());

  const topLevelFolders = getFolderChildren(folderPaths, '');

  // Authoring/review readiness is separate from the student deadline
  // lifecycle. Explicit incomplete/needs-review drafts stay in the repair
  // workflow and do not leak into the normal reusable Assignment Library.
  // Legacy assignments without an authoringState remain visible until they
  // are reviewed/migrated so this rollout never makes old library work vanish.
  const versionGroups = useMemo(() => groupCurrentLibraryReleases(
    assignments.filter((assignment) => (
      isAssignmentEligibleForNormalLibrary(assignment)
      && matchesSmartView(assignment, smartView, { nowValue, classSchedule, classes })
    )),
  ), [assignments, smartView, nowValue, classSchedule, classes]);

  const visibleForSmartView = useMemo(() => {
    const visible = [];
    versionGroups.visible.forEach((assignment) => {
      const lineage = normalizeContentLineage(assignment);
      if (lineage.familyId && expandedVersionFamilies.has(lineage.familyId)) {
        visible.push(...(versionGroups.families.get(lineage.familyId) || [assignment]));
      } else {
        visible.push(assignment);
      }
    });
    return visible;
  }, [versionGroups, expandedVersionFamilies]);

  const filteredAssignments = useMemo(() => {
    const items = visibleForSmartView.filter((assignment) => (
      assignmentFolderMatches(assignment, selectedFolder)
      && titleOrFolderMatches(assignment, searchQuery)
    ));
    return [...items].sort((left, right) => {
      if (sortMode === 'due') return new Date(left.dueAt || left.dueDate || 0).getTime() - new Date(right.dueAt || right.dueDate || 0).getTime();
      if (sortMode === 'status') return getAssignmentLifecycle(left, nowValue).status.localeCompare(getAssignmentLifecycle(right, nowValue).status);
      return String(left.title || '').localeCompare(String(right.title || ''));
    });
  }, [visibleForSmartView, selectedFolder, searchQuery, sortMode, nowValue]);

  const uncategorizedCount = visibleForSmartView.filter((assignment) => !normalizeFolderPath(assignment.folder)).length;

  const closeDialog = () => { setFolderDialog(null); setDialogError(null); };
  // Escape closes the folder dialog; with a new name typed (a folder's name, or a rename that differs) it asks first
  // (ui/escapeAsksFirst.js). Deleting holds nothing typed.
  const folderTyped = Boolean(folderDialog) && folderDialog.mode !== 'delete'
    && String(folderDialog.input || '').trim() !== (folderDialog.mode === 'rename' ? String(folderDialog.path || '').trim() : '');
  const onFolderEscape = useEscapeThatAsks(folderTyped, closeDialog);

  const submitDialog = () => {
    if (!folderDialog) return;
    const value = normalizeFolderPath(folderDialog.input);
    if (folderDialog.mode === 'delete') {
      onDeleteFolder(folderDialog.path);
      if (selectedFolder === folderDialog.path) setSelectedFolder('');
      closeDialog();
      return;
    }
    if (!value) {
      setDialogError('Enter a folder name.');
      return;
    }
    if (folderDialog.mode === 'create') {
      if (folderPaths.includes(value)) {
        setDialogError('That folder already exists.');
        return;
      }
      onCreateFolder(value);
    } else if (folderDialog.mode === 'rename') {
      if (value !== folderDialog.path && folderPaths.includes(value)) {
        setDialogError('That folder already exists.');
        return;
      }
      onRenameFolder(folderDialog.path, value);
      if (selectedFolder === folderDialog.path) setSelectedFolder(value);
    }
    closeDialog();
  };

  const handleDropOnFolder = (folderPath) => {
    setDragOverFolder(null);
    if (draggedAssignmentId) onMoveAssignment(draggedAssignmentId, folderPath);
    setDraggedAssignmentId(null);
  };

  const toggleFolderPane = () => setFolderPaneCollapsed((current) => {
    const next = !current;
    try { window.localStorage.setItem('mathmaster:library:folder-pane-collapsed', String(next)); } catch { /* best effort */ }
    return next;
  });

  const toggleExpanded = (path) => setExpandedPaths((current) => {
    const next = new Set(current);
    if (next.has(path)) next.delete(path); else next.add(path);
    try { window.localStorage.setItem('mathmaster:library:expanded-folders', JSON.stringify([...next])); } catch { /* best effort */ }
    return next;
  });

  const toggleVersionFamily = (familyId) => setExpandedVersionFamilies((current) => {
    const next = new Set(current);
    if (next.has(familyId)) next.delete(familyId); else next.add(familyId);
    return next;
  });

  return (
    // A chosen chip or folder is the theme's text blue in the new view: the plain blue on its tint is under the contrast minimum.
    <div style={{ textAlign: 'left', ...(nv && { '--mm-primary': 'var(--mm-primary-text)' }) }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px', marginBottom: '16px' }}>
        <h2 style={{ margin: 0, ...(nv && { marginRight: 'auto' }) }}>Library{nv && <span className="tw-small tw-muted" style={{ marginLeft: 10 }}>{filteredAssignments.length} lesson{filteredAssignments.length === 1 ? '' : 's'}</span>}</h2>
        {extraAction}
        <button
          type="button"
          onClick={() => onNavigateToAssignments({ folder: selectedFolder, smartView })}
          style={{ padding: '9px 16px', background: '#1a73e8', color: '#fff', border: 'none', borderRadius: '8px', fontWeight: 'bold', cursor: 'pointer' }}
        >
          {/* The new view gives no number here: Assignments counts the top bar's class, and every version. */}
          {nv ? 'Show in Assignments' : `View ${filteredAssignments.length} in Assignments`} &rarr;
        </button>
      </div>

      <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', alignItems: 'center', marginBottom: '14px' }}>
        <input
          type="text"
          value={searchQuery}
          onChange={(event) => setSearchQuery(event.target.value)}
          placeholder="Search title or folder"
          aria-label="Search title or folder"
          style={{ flex: '1 1 220px', padding: '9px 12px', border: '1px solid var(--mm-border)', borderRadius: '8px' }}
        />
        <select value={sortMode} onChange={(event) => setSortMode(event.target.value)} aria-label="Sort library assignments" style={{ padding: '8px 10px', border: '1px solid var(--mm-border)', borderRadius: 8, background: 'var(--mm-surface)' }}><option value="title">Sort: Title</option><option value="due">Sort: Due date</option><option value="status">Sort: Status</option></select>
        {SMART_VIEWS.map((view) => (
          <button
            type="button"
            key={view.id}
            onClick={() => setSmartView((current) => (current === view.id ? '' : view.id))}
            style={{
              padding: '7px 12px',
              borderRadius: '999px',
              border: smartView === view.id ? '1px solid #1a73e8' : '1px solid var(--mm-border)',
              background: smartView === view.id ? 'var(--mm-primary-soft)' : 'var(--mm-surface)',
              color: smartView === view.id ? 'var(--mm-primary)' : 'var(--mm-text-muted)',
              fontWeight: 'bold',
              fontSize: 'calc(12 * var(--mm-px))',
              cursor: 'pointer',
            }}
          >
            {view.label}
          </button>
        ))}
      </div>

      <div style={{ display: 'flex', gap: '18px', alignItems: 'flex-start', flexWrap: 'wrap' }}>
        {folderPaneCollapsed ? <button type="button" onClick={toggleFolderPane} aria-label="Expand folders" title="Expand folders" style={{ flex: '0 0 44px', width: 44, minHeight: 170, border: '1px solid var(--mm-border)', borderRadius: 10, background: 'var(--mm-surface-sunken)', color: 'var(--mm-primary-text)', fontWeight: 900, cursor: 'pointer', writingMode: 'vertical-rl' }}>› Folders</button> : <div style={{ flex: '0 0 260px', minWidth: '220px', border: '1px solid var(--mm-border)', borderRadius: '10px', padding: '12px', background: 'var(--mm-surface-sunken)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
            <strong style={{ fontSize: 'calc(13 * var(--mm-px))', color: 'var(--mm-text-muted)', textTransform: 'uppercase' }}>Folders</strong>
            <div style={{ display: 'flex', gap: 5 }}><button type="button" onClick={() => setFolderDialog({ mode: 'create', input: '' })} style={{ fontSize: 'calc(11 * var(--mm-px))', padding: '3px 8px', border: '1px solid #1a73e8', borderRadius: '6px', background: 'var(--mm-surface)', color: 'var(--mm-primary)', fontWeight: 'bold', cursor: 'pointer' }}>+ New</button><button type="button" onClick={toggleFolderPane} title="Collapse folders" aria-label="Collapse folders" style={{ width: 28, border: '1px solid var(--mm-border)', borderRadius: 6, background: 'var(--mm-surface)', color: 'var(--mm-text-muted)' }}>‹</button></div>
          </div>

          <button
            type="button"
            onClick={() => setSelectedFolder('')}
            style={{ display: 'block', width: '100%', textAlign: 'left', padding: '6px 8px', marginBottom: '2px', border: 'none', borderRadius: '7px', background: selectedFolder === '' ? 'var(--mm-primary-soft)' : 'transparent', color: selectedFolder === '' ? 'var(--mm-primary-text)' : 'var(--mm-text)', fontWeight: selectedFolder === '' ? 800 : 600, fontSize: 'calc(13 * var(--mm-px))', cursor: 'pointer' }}
          >
            All ({visibleForSmartView.length})
          </button>
          <button
            type="button"
            onClick={() => setSelectedFolder(UNCATEGORIZED)}
            onDragOver={(event) => { event.preventDefault(); setDragOverFolder(UNCATEGORIZED); }}
            onDragLeave={() => setDragOverFolder(null)}
            onDrop={(event) => { event.preventDefault(); handleDropOnFolder(''); }}
            style={{ display: 'block', width: '100%', textAlign: 'left', padding: '6px 8px', marginBottom: '8px', border: dragOverFolder === UNCATEGORIZED ? '2px dashed #188038' : '2px solid transparent', borderRadius: '7px', background: dragOverFolder === UNCATEGORIZED ? 'var(--mm-success-bg)' : selectedFolder === UNCATEGORIZED ? 'var(--mm-primary-soft)' : 'transparent', color: selectedFolder === UNCATEGORIZED ? 'var(--mm-primary-text)' : 'var(--mm-text)', fontWeight: selectedFolder === UNCATEGORIZED ? 800 : 600, fontSize: 'calc(13 * var(--mm-px))', cursor: 'pointer' }}
          >
            Uncategorized ({uncategorizedCount})
          </button>

          {topLevelFolders.length === 0 && <p style={{ fontSize: 'calc(12 * var(--mm-px))', color: 'var(--mm-text-subtle)', margin: '4px 0' }}>No folders yet. Create one to start organizing assignments.</p>}
          {topLevelFolders.map((path) => (
            <FolderRow
              key={path}
              path={path}
              depth={0}
              folderPaths={folderPaths}
              selectedFolder={selectedFolder}
              onSelect={setSelectedFolder}
              onOpenDialog={setFolderDialog}
              dragOverFolder={dragOverFolder}
              onDragOverFolder={setDragOverFolder}
              onDropOnFolder={handleDropOnFolder}
              expandedPaths={expandedPaths}
              onToggleExpanded={toggleExpanded}
            />
          ))}
        </div>}

        <div style={{ flex: '1 1 320px', minWidth: '260px' }}>
          {filteredAssignments.length === 0 && <p style={{ color: 'var(--mm-text-subtle)' }}>{assignments.length ? 'No assignments match this filter.' : assignmentsUnread ? 'Your assignments could not be read.' : 'No assignments yet. Create one under Assignments and it shows here.'}</p>}
          {filteredAssignments.map((assignment) => {
            const lifecycle = getAssignmentLifecycle(assignment, nowValue);
            const lineage = normalizeContentLineage(assignment);
            const familyReleases = lineage.familyId ? (versionGroups.families.get(lineage.familyId) || []) : [];
            const hasVersionHistory = familyReleases.length > 1;
            const versionHistoryOpen = Boolean(lineage.familyId && expandedVersionFamilies.has(lineage.familyId));
            const isUnassigned = (!Array.isArray(assignment.assignedClassIds) || assignment.assignedClassIds.filter(Boolean).length === 0)
              && (!Array.isArray(assignment.assignedClassPeriods) || assignment.assignedClassPeriods.filter(Boolean).length === 0);
            return (
              <div
                key={assignment.id}
                draggable
                onDragStart={() => setDraggedAssignmentId(assignment.id)}
                onDragEnd={() => setDraggedAssignmentId(null)}
                onClick={() => onNavigateToAssignments({ folder: selectedFolder, smartView })}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: '10px',
                  padding: '10px 12px',
                  marginBottom: '8px',
                  borderRadius: '8px',
                  border: '1px solid var(--mm-border)',
                  background: draggedAssignmentId === assignment.id ? 'var(--mm-surface-control)' : 'var(--mm-surface)',
                  cursor: 'grab',
                }}
              >
                <div style={{ flex: '1 1 auto', minWidth: 0 }}>
                  {/* The row answers a click (it opens Assignments on this folder); its title is the keyboard's way
                      to the same (TT27), as the buttons beside it stop the row's press and its drag. A button does
                      not inherit the page's letter spacing or text rendering, so they are named: the title reads
                      exactly as it did before it was a button. */}
                  <div style={{ fontWeight: 'bold' }}>
                    <button
                      type="button"
                      aria-label={`Open ${assignment.title} in Assignments`}
                      onClick={(event) => { event.stopPropagation(); onNavigateToAssignments({ folder: selectedFolder, smartView }); }}
                      onMouseDown={(event) => event.stopPropagation()}
                      // At least 24 px tall (WCAG 2.5.8): on a phone it was 23 px, beside the folder's open actions (a11y sweep 2026-11-28).
                      style={{ minHeight: 24, padding: 0, border: 0, background: 'transparent', color: 'inherit', font: 'inherit', letterSpacing: 'inherit', textRendering: 'inherit', textAlign: 'left', cursor: 'pointer' }}
                    >
                      {assignment.title}
                    </button>
                  </div>
                  <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center', marginTop: 4 }}>
                    {!nv && <span style={{ fontSize: 'calc(11 * var(--mm-px))', fontWeight: 800, padding: '2px 6px', borderRadius: 999, background: 'var(--mm-primary-soft)', color: 'var(--mm-primary-text)' }}>
                      {contentVersionLabel(assignment)}
                    </span>}
                    {!nv && lineage.familyId && <span style={{ fontSize: 'calc(10 * var(--mm-px))', fontWeight: 900, padding: '2px 6px', borderRadius: 999, background: lineage.releaseStatus === 'superseded' ? 'var(--mm-surface-control)' : 'var(--mm-success-bg)', color: lineage.releaseStatus === 'superseded' ? 'var(--mm-text-muted)' : 'var(--mm-success-text)' }}>
                      {lineage.releaseStatus === 'superseded' ? 'SUPERSEDED' : 'CURRENT'}
                    </span>}
                    {hasVersionHistory && <button
                      type="button"
                      onClick={(event) => { event.stopPropagation(); toggleVersionFamily(lineage.familyId); }}
                      onMouseDown={(event) => event.stopPropagation()}
                      style={{ border: 0, background: 'transparent', color: 'var(--mm-primary-text)', fontSize: 'calc(11 * var(--mm-px))', fontWeight: 800, cursor: 'pointer', padding: 0 }}
                    >
                      {versionHistoryOpen ? 'Hide Version History' : 'Version History'}
                    </button>}
                  </div>
                  <div style={{ fontSize: 'calc(12 * var(--mm-px))', color: 'var(--mm-text-muted)', marginTop: 3 }}>
                    {normalizeFolderPath(assignment.folder) || 'Uncategorized'} &middot; {assignment.archived ? 'archived' : lifecycle.status}{nv && hasVersionHistory && ` · version ${contentVersionOf(assignment)}${lineage.releaseStatus === 'superseded' ? ', replaced by a newer one' : ''}`}
                  </div>
                </div>
                {isUnassigned && typeof onAssignAssignment === 'function' && (
                  <button
                    type="button"
                    onClick={(event) => {
                      event.stopPropagation();
                      onAssignAssignment(assignment);
                    }}
                    onMouseDown={(event) => event.stopPropagation()}
                    style={{
                      flex: '0 0 auto',
                      minHeight: 38,
                      padding: '7px 12px',
                      border: '1px solid #1a73e8',
                      borderRadius: 8,
                      background: '#1a73e8',
                      color: '#fff',
                      fontWeight: 800,
                      cursor: 'pointer',
                    }}
                  >
                    Assign to class
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {folderDialog && (
        <div role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) closeDialog(); }} style={dialogOverlayStyle}>
          <Dialog aria-labelledby={folderDialogTitleId} onClose={onFolderEscape} style={dialogCardStyle}>
            {folderDialog.mode === 'delete' ? (
              <>
                <h3 id={folderDialogTitleId} style={{ marginTop: 0 }}>Delete &ldquo;{getFolderLabel(folderDialog.path)}&rdquo;?</h3>
                <p style={{ color: 'var(--mm-text-muted)', fontSize: 'calc(13 * var(--mm-px))' }}>
                  Assignments inside this folder become Uncategorized. Subfolders are removed too. This does not delete any assignment.
                </p>
              </>
            ) : (
              <>
                <h3 id={folderDialogTitleId} style={{ marginTop: 0 }}>{folderDialog.mode === 'create' ? 'New folder' : 'Rename folder'}</h3>
                <label style={{ display: 'block', fontWeight: 'bold', fontSize: 'calc(13 * var(--mm-px))', marginBottom: '6px' }}>
                  Folder path
                  {/* data-autofocus, not autoFocus: React's autoFocus moves focus before the Dialog has noted the
                      control that opened it, so closing it dropped focus to the page (a11y sweep 2026-11-28). */}
                  <input
                    data-autofocus
                    type="text"
                    value={folderDialog.input}
                    onChange={(event) => setFolderDialog((current) => ({ ...current, input: event.target.value }))}
                    placeholder="Algebra I/Module 1/Topic 1"
                    style={{ display: 'block', width: '100%', marginTop: '6px', padding: '10px', border: '1px solid var(--mm-border)', borderRadius: '7px', boxSizing: 'border-box' }}
                  />
                </label>
                <p style={{ fontSize: 'calc(11 * var(--mm-px))', color: 'var(--mm-text-subtle)', margin: '4px 0 0' }}>Use &ldquo;/&rdquo; to nest a subfolder, e.g. Algebra I/Module 1.</p>
              </>
            )}
            {dialogError && <p style={{ color: 'var(--mm-danger)', fontWeight: 'bold', fontSize: 'calc(13 * var(--mm-px))' }}>{dialogError}</p>}
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '18px' }}>
              <button type="button" onClick={closeDialog} style={{ padding: '9px 14px', border: '1px solid var(--mm-border)', borderRadius: '8px', background: 'var(--mm-surface)', color: 'var(--mm-text-muted)', fontWeight: 'bold', cursor: 'pointer' }}>Cancel</button>
              <button
                type="button"
                onClick={submitDialog}
                style={{ padding: '9px 16px', border: 'none', borderRadius: '8px', background: folderDialog.mode === 'delete' ? '#c5221f' : '#1a73e8', color: '#fff', fontWeight: 'bold', cursor: 'pointer' }}
              >
                {folderDialog.mode === 'delete' ? 'Delete' : folderDialog.mode === 'create' ? 'Create' : 'Save'}
              </button>
            </div>
          </Dialog>
        </div>
      )}
    </div>
  );
}
