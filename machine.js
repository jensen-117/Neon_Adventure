// M4 only. All changes live in this mount, separate from the expedition.
import { panel, textBlock, selectionList, choiceStrip, commandBox, valueField,
  counter, resultList, nextIndex, revealSelection } from './components.js';
import { createViewport } from './viewport.js';
import { newBattle, battlePanel, orderInput } from './battle.js';

const names = labels => labels.map(name => ({ name }));
const demos = [
  ['nest','Pterosaur nest'], ['fight','Combat'], ['trail','Exploring log'],
  ['shop','Merchant'], ['buy','Buy'], ['sell','Sell'], ['win','Victory'],
  ['loss','Defeat'], ['haven','Haven'], ['ranks','Job placement'],
  ['jobs','Job listing'], ['job','Job details'],
];
const branches = [
  ['Egg','You wrap one warm egg in your scarf. Halfway down the ridge, your scarf hiccups.','Speckled egg'],
  ['Hatchling','You take one step back. The hatchling takes one step forward. By the third step you have both agreed on the arrangement.','Tiny companion'],
  ['Feathers','A fistful of blue down catches the wind. For a moment your heels lift clear of the rock.','Lift down'],
  ['Wait','The sky goes dark. The mother has brought company.',''],
  ['Leave','You climb down empty-handed. From the ridge comes a very good imitation of your whistle.',''],
];
const ranks = ['G','F','E'];
const work = [
  ['Gather in Plains','Bring five sprigs of sunmint. Please check for bees.','Gather flora','Plains'],
  ['Chart the forest','Mark three hollow trees on a single chart.','Survey','Deep Forest'],
  ['Light the causeway','Restore four lamps along the old plank road.','Lamplighting','Peat Swamps'],
];
const goods = [
  ['Flame pot',10], ['Iron key',18], ['Travel ration',4], ['Tin whistle',8],
  ['Apothecary’s folding herbarium',32], ['Gilded compass',999999],
  ...Array.from({length:24},(_,i)=>['Field guide · '+(i+1),5+i]),
];

export function mountMachine(host, setVista) {
  const root = { id:'index', cursor:0 };
  const stack = createViewport(root);
  const open = (id, data={}) => stack.push({ id, cursor:0, ...data });
  const pocket = new Map([[1,2],[2,3]]);
  let gold = 123;
  let box;
  const stepOf = { forward:-1, 'turn-left':-1, 'turn-right':1, 'turn-180':1 };
  const pick = i => handle('confirm', i);
  const options = items => ({items, cursor:stack.active.cursor, onPick:pick});
  const strip = items => choiceStrip(options(items));
  const page = (title, body, footer) => panel({title, body, footer});
  const hint = content => {
    const node = textBlock(content);
    node.className = 'cartridge-hint';
    return node;
  };


  function launch(id) {
    open(id, id === 'fight' ? { battle:newBattle() } : {});
  }

  function stock(buying) {
    return goods.flatMap(([name, price], key) => {
      const count = pocket.get(key) ?? 0;
      if (!buying && !count) return [];
      const unit = buying ? price : Math.floor(price/2);
      return [{ key, name, price:unit, value:unit+'g', subtitle:'Held ×'+count,
        disabled:buying && unit > gold, limit:buying ? Math.floor(gold/unit) : count }];
    });
  }

  function itemsFor(s) {
    switch (s.id) {
      case 'index': return demos.map(([id,name], i) => ({name, value:String(i+1).padStart(2,'0')}));
      case 'nest': return names(branches.map(x=>x[0]));
      case 'shop': return names(['Buy','Sell','Exit']);
      case 'buy': case 'sell': return stock(s.id==='buy');
      case 'haven': return names(['Rune Gate','Job Placement']);
      case 'ranks': return names(ranks.map(r=>r+'-ranked jobs'));
      case 'jobs': return names(work.map(j=>j[0]));
      case 'job': return names(['Back','Accept']);
      default: return [];
    }
  }

  function trade(s, items) {
    const buying = s.id === 'buy';
    const item = items[s.cursor];
    const body = document.createElement('div');
    body.className = 'trade';
    const list = selectionList({...options(items), empty:buying?'No stock':'Pack empty'});
    const side = document.createElement('div');
    side.className = 'trade-side';
    side.append(valueField('Gold',gold+'g'));
    if (s.qty) {
      list.inert = true;
      side.append(textBlock(buying?'Buy how many?':'Sell how many?'),
        counter({value:s.qty, max:item.limit, unitPrice:item.price, onChange:q=>{s.qty=q;render();}}));
    } else side.append(textBlock(s.notice ?? (item ? 'ACT for quantity' : 'BACK to return')));
    body.append(list,side);
    return page(buying?'Buy':'Sell',body);
  }

  function view(s,items) {
    const rank = s.rank ?? 0;
    const job = s.job ?? 0;
    switch(s.id) {
      case 'index': return page('Preview cartridge · M4',selectionList(options(items)),hint('ACT to open · MENU for index'));
      case 'nest': return page('The high nest',textBlock([
        'Three speckled eggs lie in a coil of blue down. A hatchling blinks up at you. You blink back. It copies you.',
        '\n\nYour guidebook calls this ',{text:'imprinting',className:'fx-highlight'},'.',
        '\n\nA shadow passes over the ridge. You have time for one thing. Wait for the mother and you risk the whole nest.',
      ]),strip(items));
      case 'ending': return page('The high nest',textBlock(branches[s.branch][1]),
        s.branch===3 ? hint('ACT to face her · BACK to reconsider') : hint((branches[s.branch][2] || 'Nest undisturbed')+' · ACT to replay'));
      case 'fight': return battlePanel(s.battle,pick);
      case 'win': case 'loss': {
        const won = s.id==='win';
        return page(won?'Victory!':'Defeat!',resultList(won ?
          [['Crownwing crest','×1'],['Sky amber','×3'],['Gold','+291g'],['Experience','+111']] :
          [['Rations','−2'],['Iron key','−1'],['Gold','−23g'],['Infirmary tab','+8g']]),
          hint('ACT to continue'));
      }
      case 'trail': return page('Spine Trail', textBlock([
        'You leave the last pine behind.\n\n',
        '01   Something whistles above you.\n\n',
        '02   A sliver of blue down drifts uphill against the wind.\n\n',
        '03   Fresh scratches score the rock.\n\n',
        '04   You crest the ridge. A small beak pokes over the rim of a nest.',
      ]),hint('↑ ↓ Read · ACT to approach'));
      case 'shop': {
        const body = document.createElement('div');
        body.className = 'shop-head';
        body.append(commandBox(options(items)),valueField('Gold',gold+'g'));
        return page('Merchant train',body,hint('The driver tips a weathered hat.'));
      }
      case 'buy': case 'sell': return trade(s,items);
      case 'haven': return page('Haven Avenue',selectionList(options(items)),hint('Rune Gate opens the Spine Trail.'));
      case 'ranks': return page('Job placement',selectionList(options(items)));
      case 'jobs': return page(ranks[rank]+'-ranked jobs',selectionList(options(items)));
      case 'job': return page(work[job][0],textBlock(work[job][1]+'\n\nRegion · '+work[job][3]+
        '\nSkill · '+work[job][2]+' '+(rank+1)*10+'\nReward · '+(rank+1)*500+'g'),strip(items));
      case 'accepted': return page('Contract accepted',textBlock(work[job][0]+'\n\nThe clerk stamps your slip and slides it under the grille.'),hint('ACT to continue'));
    }
  }

  function render() {
    const s = stack.active;
    const items = itemsFor(s);
    if (items.length) s.cursor = nextIndex(items,s.cursor);
    const alpine = ['nest','ending','trail'].includes(s.id);
    const fight = ['fight','win','loss'].includes(s.id);
    const shop = ['shop','buy','sell'].includes(s.id);
    const fresh = view(s,items);
    if (s.id === 'nest') {
      const position = document.createElement('small');
      position.textContent = '◀ ' + (s.cursor+1) + '/' + items.length + ' ▶';
      fresh.querySelector('h2').append(position);
    }
    fresh.dataset.demo = s.id;
    fresh.classList.add('cartridge');
    if (box) box.replaceWith(fresh);
    else host.append(fresh);
    box = fresh;
    setVista(fight?'roost':alpine?'nest':shop?'merchant_train':'city',
      box.querySelector('h2').textContent, fight?'plains':alpine?'swamp':'city');
    const pane = box.querySelector('.panel-body');
    pane.scrollTop = s.scroll ?? 0;
    const list = box.querySelector('.trade .menu-list,.choice-strip');
    if (list) list.scrollLeft = s.left ?? 0;
    if (list) list.scrollTop = s.listTop ?? 0;
    if (s.id!=='fight') revealSelection(list ?? pane);
  }

  function handle(action,index) {
    const s = stack.active;
    const pane = box.querySelector('.panel-body');
    const list = box.querySelector('.trade .menu-list,.choice-strip');
    s.scroll = pane.scrollTop;
    s.left = list?.scrollLeft;
    s.listTop = list?.scrollTop;
    const step = stepOf[action] ?? 0;
    const items = itemsFor(s);
    if (action==='menu') stack.reset(root);
    else if (s.id==='fight') {
      const outcome = orderInput(s.battle,action,step,index);
      if (outcome==='exit') stack.pop();
      else if (outcome) stack.replace({id:outcome,cursor:0});
    } else if (action==='back') {
      if (s.qty) s.qty = 0;
      else stack.pop();
    } else if (s.qty) {
      const item = items[s.cursor];
      if (step) {
        const d = action==='forward' || action==='turn-right' ? 1 : -1;
        s.qty = Math.max(1,Math.min(item.limit,s.qty+d));
      } else if (action==='confirm') {
        const amount = s.id==='buy' ? s.qty : -s.qty;
        pocket.set(item.key,(pocket.get(item.key) ?? 0)+amount);
        gold -= amount*item.price;
        s.notice = (amount>0?'Bought ':'Sold ')+s.qty+' × '+item.name;
        s.qty = 0;
      }
    } else if (step) {
      if ((!items.length || ['nest','job'].includes(s.id)) && ['forward','turn-180'].includes(action)) {
        pane.scrollTop += step*Math.max(24,pane.clientHeight-30);
        return;
      }
      if (items.length) s.cursor = nextIndex(items,s.cursor,step);
      s.notice = null;
    } else if (action==='confirm') {
      const i = index ?? s.cursor;
      if (items.length && (!items[i] || items[i].disabled)) return;
      s.cursor = i;
      switch(s.id) {
        case 'index': launch(demos[i][0]); break;
        case 'trail': launch('nest'); break;
        case 'nest': open('ending',{branch:i}); break;
        case 'ending':
          if (s.branch===3) stack.replace({id:'fight',battle:newBattle()});
          else stack.pop();
          break;
        case 'shop': if (i===2) stack.pop(); else launch(i?'sell':'buy'); break;
        case 'buy': case 'sell': if (items[i]) s.qty=1; break;
        case 'haven': launch(i?'ranks':'trail'); break;
        case 'ranks': open('jobs',{rank:i}); break;
        case 'jobs': open('job',{rank:s.rank,job:i}); break;
        case 'job': if (i) stack.replace({id:'accepted',job:s.job}); else stack.pop(); break;
        default: stack.pop();
      }
    } else return;
    render();
  }
  render();
  return handle;
}
