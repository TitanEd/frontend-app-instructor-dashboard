import { screen } from '@testing-library/react';
import { useParams } from 'react-router-dom';
import { useAddLearnersToCohort } from '@src/cohorts/data/apiHook';
import { useCohortContext } from '@src/cohorts/components/CohortContext';
import ManageLearners from '@src/cohorts/components/ManageLearners';
import messages from '@src/cohorts/messages';
import { renderWithAlertAndIntl } from '@src/testUtils';
import * as AlertProvider from '@src/providers/AlertProvider';
import userEvent from '@testing-library/user-event';

jest.mock('react-router-dom', () => ({
  useParams: jest.fn(),
}));

jest.mock('@src/cohorts/data/apiHook', () => ({
  useAddLearnersToCohort: jest.fn(),
}));

jest.mock('@src/cohorts/components/CohortContext', () => ({
  useCohortContext: jest.fn(),
}));

const renderWithAlertProvider = () => renderWithAlertAndIntl(<ManageLearners />);

describe('ManageLearners', () => {
  const mutateMock = jest.fn();
  const addAlertMock = jest.fn();
  const clearAlertsMock = jest.fn();
  let useAlertSpy: jest.SpyInstance;

  beforeEach(() => {
    (useParams as jest.Mock).mockReturnValue({ courseId: 'course-v1:edX+Test+2024' });
    (useCohortContext as jest.Mock).mockReturnValue({ selectedCohort: { id: 123 } });
    (useAddLearnersToCohort as jest.Mock).mockReturnValue({ mutate: mutateMock });

    useAlertSpy = jest.spyOn(AlertProvider, 'useAlert').mockReturnValue({
      addAlert: addAlertMock,
      clearAlerts: clearAlertsMock,
      showToast: jest.fn(),
      showModal: jest.fn(),
      showInlineAlert: jest.fn(),
      dismissInlineAlert: jest.fn(),
      inlineAlerts: [],
      alerts: [],
      removeAlert: jest.fn(),
    });

    mutateMock.mockReset();
    addAlertMock.mockReset();
    clearAlertsMock.mockReset();
  });

  afterEach(() => {
    useAlertSpy.mockRestore();
  });

  it('render all static texts', () => {
    renderWithAlertProvider();
    expect(screen.getByRole('heading', { name: messages.addLearnersTitle.defaultMessage })).toBeInTheDocument();
    expect(screen.getByText(messages.addLearnersSubtitle.defaultMessage)).toBeInTheDocument();
    expect(screen.getByText(messages.addLearnersInstructions.defaultMessage)).toBeInTheDocument();
    expect(screen.getByPlaceholderText(messages.learnersExample.defaultMessage)).toBeInTheDocument();
    expect(screen.getByText(messages.addLearnersFootnote.defaultMessage)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /\+ Add Learners/i })).toBeInTheDocument();
  });

  it('updates textarea value and calls mutate on button click', async () => {
    renderWithAlertProvider();
    const textarea = screen.getByPlaceholderText(messages.learnersExample.defaultMessage);
    const user = userEvent.setup();
    await user.type(textarea, 'user1@example.com,user2@example.com');
    await user.click(screen.getByRole('button', { name: /\+ Add Learners/i }));
    expect(mutateMock).toHaveBeenCalledWith(
      ['user1@example.com', 'user2@example.com'],
      expect.objectContaining({
        onSuccess: expect.any(Function),
        onError: expect.any(Function),
      })
    );
  });

  it.each(['', '   ', ' , \n '])('asks for learners instead of calling the API when the input is %j', async (value) => {
    renderWithAlertProvider();
    const user = userEvent.setup();
    if (value) {
      await user.type(screen.getByPlaceholderText(messages.learnersExample.defaultMessage), value);
    }
    await user.click(screen.getByRole('button', { name: /\+ Add Learners/i }));
    expect(mutateMock).not.toHaveBeenCalled();
    expect(addAlertMock).toHaveBeenCalledWith({
      type: 'error',
      message: messages.addLearnersEmptyMessage.defaultMessage
    });
  });

  it('calls onError if mutate fails and shows error alert', async () => {
    renderWithAlertProvider();
    const textarea = screen.getByPlaceholderText(messages.learnersExample.defaultMessage);
    const user = userEvent.setup();
    await user.type(textarea, 'user@example.com');
    await user.click(screen.getByRole('button', { name: /\+ Add Learners/i }));

    const callArgs = mutateMock.mock.calls[0][1];
    const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
    callArgs.onError('error!');

    expect(consoleErrorSpy).toHaveBeenCalledWith('error!');
    expect(addAlertMock).toHaveBeenCalledWith({
      type: 'error',
      message: messages.addLearnersRequestFailedMessage.defaultMessage
    });
    consoleErrorSpy.mockRestore();
  });

  it('uses default cohort id 0 if selectedCohort is missing', async () => {
    (useCohortContext as jest.Mock).mockReturnValue({ selectedCohort: undefined });
    renderWithAlertProvider();
    const user = userEvent.setup();
    await user.type(screen.getByPlaceholderText(messages.learnersExample.defaultMessage), 'user@example.com');
    await user.click(screen.getByRole('button', { name: /\+ Add Learners/i }));
    expect(mutateMock).toHaveBeenCalled();
  });

  it('clears alerts before adding learners', async () => {
    renderWithAlertProvider();
    const textarea = screen.getByPlaceholderText(messages.learnersExample.defaultMessage);
    const user = userEvent.setup();
    await user.type(textarea, 'user@example.com');
    await user.click(screen.getByRole('button', { name: /\+ Add Learners/i }));

    expect(clearAlertsMock).toHaveBeenCalled();
  });

  it('handles different input formats (newlines and commas)', async () => {
    renderWithAlertProvider();
    const user = userEvent.setup();
    const textarea = screen.getByPlaceholderText(messages.learnersExample.defaultMessage);

    // Test with newlines
    await user.type(textarea, 'user1@example.com\nuser2@example.com\n\nuser3@example.com');
    await user.click(screen.getByRole('button', { name: /\+ Add Learners/i }));

    expect(mutateMock).toHaveBeenCalledWith(
      ['user1@example.com', 'user2@example.com', 'user3@example.com'],
      expect.objectContaining({
        onSuccess: expect.any(Function),
        onError: expect.any(Function),
      })
    );
  });

  it('handles mixed separators and extra spaces', async () => {
    renderWithAlertProvider();
    const textarea = screen.getByPlaceholderText(messages.learnersExample.defaultMessage);
    const user = userEvent.setup();
    await user.type(textarea, '  user1@example.com,  user2@example.com  \n user3@example.com , \n\n  ');
    await user.click(screen.getByRole('button', { name: /\+ Add Learners/i }));

    expect(mutateMock).toHaveBeenCalledWith(
      ['user1@example.com', 'user2@example.com', 'user3@example.com'],
      expect.objectContaining({
        onSuccess: expect.any(Function),
        onError: expect.any(Function),
      })
    );
  });

  describe('onSuccess callback with handleAlertMessages', () => {
    it('shows warning alert for preassigned learners', async () => {
      renderWithAlertProvider();
      const user = userEvent.setup();
      await user.type(screen.getByPlaceholderText(messages.learnersExample.defaultMessage), 'user@example.com');
      await user.click(screen.getByRole('button', { name: /\+ Add Learners/i }));

      const callArgs = mutateMock.mock.calls[0][1];
      const response = {
        added: [],
        changed: [],
        preassigned: ['user1@example.com', 'user2@example.com'],
        present: [],
        unknown: []
      };

      callArgs.onSuccess(response);

      expect(addAlertMock).toHaveBeenCalledWith({
        type: 'warning',
        message: expect.stringContaining('2'),
        extraContent: expect.any(Array)
      });
    });

    it('shows success alert for added and changed learners', async () => {
      renderWithAlertProvider();
      const user = userEvent.setup();
      await user.type(screen.getByPlaceholderText(messages.learnersExample.defaultMessage), 'user@example.com');
      await user.click(screen.getByRole('button', { name: /\+ Add Learners/i }));

      const callArgs = mutateMock.mock.calls[0][1];
      const response = {
        added: [{ username: 'user1', email: 'user1@example.com' }],
        changed: [{ username: 'user2', email: 'user2@example.com', previousCohort: 'Group B' }],
        preassigned: [],
        present: ['user3@example.com'],
        unknown: []
      };

      callArgs.onSuccess(response);

      expect(addAlertMock).toHaveBeenCalledWith({
        type: 'success',
        message: expect.stringContaining('2'),
        extraContent: expect.any(Object)
      });
    });

    it('shows error alert for unknown learners', async () => {
      renderWithAlertProvider();
      const user = userEvent.setup();
      await user.type(screen.getByPlaceholderText(messages.learnersExample.defaultMessage), 'user@example.com');
      await user.click(screen.getByRole('button', { name: /\+ Add Learners/i }));

      const callArgs = mutateMock.mock.calls[0][1];
      const response = {
        added: [],
        changed: [],
        preassigned: [],
        present: [],
        unknown: ['invaliduser', 'anotherbaduser']
      };

      callArgs.onSuccess(response);

      expect(addAlertMock).toHaveBeenCalledWith({
        type: 'error',
        message: expect.stringContaining('2'),
        extraContent: expect.any(Object)
      });
    });

    it('shows multiple alerts for mixed response types', async () => {
      renderWithAlertProvider();
      const user = userEvent.setup();
      await user.type(screen.getByPlaceholderText(messages.learnersExample.defaultMessage), 'user@example.com');
      await user.click(screen.getByRole('button', { name: /\+ Add Learners/i }));

      const callArgs = mutateMock.mock.calls[0][1];
      const response = {
        added: [{ username: 'user1', email: 'user1@example.com' }],
        changed: [],
        preassigned: ['user2@example.com'],
        present: ['user3@example.com'],
        unknown: ['baduser']
      };

      callArgs.onSuccess(response);

      // Should call addAlert 3 times (warning, success, error)
      expect(addAlertMock).toHaveBeenCalledTimes(3);

      // Check for warning alert (preassigned)
      expect(addAlertMock).toHaveBeenCalledWith({
        type: 'warning',
        message: expect.stringContaining('1'),
        extraContent: expect.any(Array)
      });

      // Check for success alert (added + changed)
      expect(addAlertMock).toHaveBeenCalledWith({
        type: 'success',
        message: expect.stringContaining('1'),
        extraContent: expect.any(Object)
      });

      // Check for error alert (unknown)
      expect(addAlertMock).toHaveBeenCalledWith({
        type: 'error',
        message: expect.stringContaining('1'),
        extraContent: expect.any(Object)
      });
    });

    it('does not show alerts when response arrays are empty', async () => {
      renderWithAlertProvider();
      const user = userEvent.setup();
      await user.type(screen.getByPlaceholderText(messages.learnersExample.defaultMessage), 'user@example.com');
      await user.click(screen.getByRole('button', { name: /\+ Add Learners/i }));

      const callArgs = mutateMock.mock.calls[0][1];
      const response = {
        added: [],
        changed: [],
        preassigned: [],
        present: [],
        unknown: []
      };

      callArgs.onSuccess(response);

      expect(addAlertMock).not.toHaveBeenCalled();
    });
  });

  it('reports malformed addresses and learners moved from another cohort, with plurals', async () => {
    renderWithAlertProvider();
    const user = userEvent.setup();
    await user.type(screen.getByPlaceholderText(messages.learnersExample.defaultMessage), 'x');
    await user.click(screen.getByRole('button', { name: /\+ Add Learners/i }));
    mutateMock.mock.calls[0][1].onSuccess({
      added: [],
      changed: [{ username: 'qa_l1', email: 'qa_l1@example.com', previousCohort: 'Group B' }],
      preassigned: [],
      present: [],
      unknown: [],
      invalid: ['not-an-email@'],
    });
    const [success, error] = addAlertMock.mock.calls.map(([alert]) => alert);
    expect(success.message).toBe('1 learner has been added to this cohort.');
    expect(error.message).toBe('1 learner could not be added to this cohort.');
    renderWithAlertAndIntl(<div>{success.extraContent}{error.extraContent}</div>);
    expect(screen.getByText(/qa_l1 was moved from the cohort Group B/)).toBeInTheDocument();
    expect(screen.getByText(/Not a valid email address: not-an-email@/)).toBeInTheDocument();
  });

  it('does not announce "0 learners added" when everyone was already in the cohort', async () => {
    renderWithAlertProvider();
    const user = userEvent.setup();
    await user.type(screen.getByPlaceholderText(messages.learnersExample.defaultMessage), 'x');
    await user.click(screen.getByRole('button', { name: /\+ Add Learners/i }));
    mutateMock.mock.calls[0][1].onSuccess({ added: [], changed: [], preassigned: [], present: ['qa_l1'], unknown: [] });
    expect(addAlertMock.mock.calls[0][0].message).toBe('No new learners were added to this cohort.');
  });
});
