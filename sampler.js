// Disposable component exercise. No game or save state.
import {
  panel, textBlock, choiceStrip, commandBox, valueField, counter,
  resultList, nextIndex, revealSelection,
} from './components.js';

export function mountSampler(host) {
  const commands = [{ name: 'Read letter' }, { name: 'Parcel', disabled: true }, { name: 'Buy stamps' }];
  const choices = [
    { name: 'Reply' }, { name: 'Keep' }, { name: 'Forward', disabled: true },
    { name: 'Seal' }, { name: 'File' }, { name: 'Return' },
  ];
  const letter = [
    'Dear neighbor,', '\n\nThe little blue bird you left with us has learned to say ',
    { text: '“Postage due.”', className: 'fx-highlight' },
    '\n\nIt now collects a copper from everyone who enters the kitchen. Yesterday it charged the cat twice.',
    '\n\nCould you come and fetch it before market day? We have twelve cousins coming for supper.',
    '\n\nYours,\nThe keeper of the Hearth Inn',
  ];
  let page = 'desk';
  let command = 0;
  let choice = 0;
  let quantity = 1;
  let receipt;
  const row = (items, cursor) => ({ items, cursor, onPick: i => handle('confirm', i) });

  function render() {
    const prior = host.querySelector('.panel');
    const scroll = prior?.dataset.page === page ? prior.querySelector('.panel-body').scrollTop : 0;
    const body = document.createElement('div');
    let title, footer;
    if (page === 'desk') {
      title = 'Haven Post';
      body.append(commandBox(row(commands, command)));
      body.append(textBlock('\nA brass bell rings. A blue feather drifts onto the counter.'));
      footer = valueField('Purse', '18g');
    } else if (page === 'letter') {
      title = 'A note from the inn';
      body.append(textBlock(letter));
      footer = choiceStrip(row(choices, choice));
    } else if (page === 'stamps') {
      title = 'Stamps · 3g each';
      body.append(counter({ value: quantity, max: 6, unitPrice: 3,
        onChange: value => { quantity = value; render(); } }));
      footer = textBlock('ACT to try · BACK to cancel');
    } else {
      title = 'Post office receipt';
      body.append(resultList(receipt));
      footer = textBlock('ACT or BACK to reset');
    }
    const box = panel({ title, body, footer });
    box.dataset.page = page;
    if (prior) prior.replaceWith(box);
    else host.append(box);
    const pane = box.querySelector('.panel-body');
    pane.scrollTop = scroll;
    revealSelection(box.querySelector('.choice-strip') ?? pane);
  }

  function handle(action, index) {
    const step = { forward: -1, 'turn-left': -1, 'turn-right': 1, 'turn-180': 1 }[action];
    if (action === 'back' || (page === 'receipt' && action === 'confirm')) {
      page = 'desk';
      quantity = 1;
    } else if (page === 'desk') {
      if (step) command = nextIndex(commands, command, step);
      else if (action === 'confirm') {
        command = index ?? command;
        page = command === 0 ? 'letter' : 'stamps';
        choice = 0;
      }
    } else if (page === 'letter') {
      if (action === 'forward' || action === 'turn-180') {
        const pane = host.querySelector('.panel-body');
        pane.scrollTop += step * Math.max(30, pane.clientHeight - 24);
        return;
      }
      if (step) choice = nextIndex(choices, choice, step);
      else if (action === 'confirm') {
        receipt = [['Letter', choices[index ?? choice].name], ['Postage', '0g']];
        page = 'receipt';
      }
    } else if (page === 'stamps') {
      if (step) {
        const change = action === 'turn-right' || action === 'forward' ? 1 : -1;
        quantity = Math.max(1, Math.min(6, quantity + change));
      } else if (action === 'confirm') {
        receipt = [['Stamps', '×' + quantity], ['Spent', quantity * 3 + 'g'], ['Purse', 18 - quantity * 3 + 'g']];
        page = 'receipt';
      }
    }
    render();
  }
  render();
  return handle;
}
