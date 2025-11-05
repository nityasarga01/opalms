import React from 'react';
import Button from '../Button';
import CloseIcon from '../icons/CloseIcon';
import PaperAirplaneIcon from '../icons/PaperAirplaneIcon';

interface EmailContent {
    to: string;
    from: string;
    subject: string;
    body: string;
}

interface SendInvitationEmailModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSend: () => void;
  emailContent: EmailContent;
}

const SendInvitationEmailModal: React.FC<SendInvitationEmailModalProps> = ({ isOpen, onClose, onSend, emailContent }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center p-4 z-[80]" role="dialog" aria-modal="true">
      <div className="bg-white rounded-lg shadow-2xl w-full max-w-2xl max-h-[90vh] flex flex-col">
        <div className="flex justify-between items-center p-4 sm:p-6 border-b border-slate-200">
          <h2 className="text-xl font-bold text-gray-800">Confirm Invitation Email</h2>
          <button onClick={onClose} className="p-1 rounded-md hover:bg-slate-200 transition-colors">
            <CloseIcon className="w-6 h-6 text-gray-600" />
          </button>
        </div>
        <div className="p-6 space-y-3 overflow-y-auto">
          <div className="flex items-baseline">
            <label className="text-sm font-medium text-gray-500 w-16">To:</label>
            <p className="text-sm text-gray-800 font-semibold">{emailContent.to}</p>
          </div>
          <div className="flex items-baseline">
            <label className="text-sm font-medium text-gray-500 w-16">From:</label>
            <p className="text-sm text-gray-800">{emailContent.from}</p>
          </div>
          <div className="flex items-baseline border-b border-slate-200 pb-3">
            <label className="text-sm font-medium text-gray-500 w-16">Subject:</label>
            <p className="text-sm text-gray-800 font-semibold">{emailContent.subject}</p>
          </div>
          <div className="pt-2">
            <textarea
              value={emailContent.body}
              readOnly
              rows={10}
              className="w-full p-3 border border-gray-200 rounded-md bg-slate-50 text-sm font-mono"
              aria-label="Email body"
            />
          </div>
        </div>
        <div className="p-4 bg-slate-50 flex justify-end space-x-3 mt-auto">
          <Button variant="outline" onClick={onClose}>Cancel</Button>
          <Button variant="secondary" onClick={onSend} leftIcon={<PaperAirplaneIcon className="w-5 h-5"/>}>
            Send Email
          </Button>
        </div>
      </div>
    </div>
  );
};

export default SendInvitationEmailModal;
