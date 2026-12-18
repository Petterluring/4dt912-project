import ToggleGroup from './ToggleGroup'

export type SelectionTool = 'rectangle' | 'lasso'

const TOOLS: { value: SelectionTool; label: string }[] = [
  { value: 'rectangle', label: 'Rectangle' },
  { value: 'lasso', label: 'Lasso' },
]

type Props = {
  tool: SelectionTool
  onToolChange: (tool: SelectionTool) => void
  message: string
  clearLabel: string
  canClear: boolean
  onClear: () => void
}

export default function SelectionToolbar({ tool, onToolChange, message, clearLabel, canClear, onClear }: Props) {
  return (
    <div className="selection-toolbar">
      <div className="selection-tool">
        <span>Selection tool</span>
        <ToggleGroup label="Selection tool" options={TOOLS} value={tool} onChange={onToolChange} />
      </div>
      <span className="selection-message" aria-live="polite">{message}</span>
      <button className="clear-selection" onClick={onClear} disabled={!canClear}>{clearLabel}</button>
    </div>
  )
}
