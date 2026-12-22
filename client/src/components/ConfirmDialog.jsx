import Modal from './Modal.jsx';

export default function ConfirmDialog({ title, text, confirmLabel = 'Удалить', onConfirm, onCancel }) {
  return (
    <Modal title={title} onClose={onCancel}>
      <p>{text}</p>
      <div className="row end">
        <button className="btn btn-ghost" onClick={onCancel}>Отмена</button>
        <button className="btn btn-danger" onClick={onConfirm}>{confirmLabel}</button>
      </div>
    </Modal>
  );
}
