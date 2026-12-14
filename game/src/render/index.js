// The one draw call the game loop and the screenshot harness share: pick the
// screen from the state and draw it at the canvas size.
import { SCREEN } from '../world.js';
import {
  drawTitle, drawHarbor, drawReef, drawWait, drawBite, drawFight, drawCatch, drawBoss, specStrip,
} from './screens.js';
import {
  drawMarket, drawJournal, drawMap, drawGear, drawDilemma, drawDayEnd, drawHelp, drawOrders, drawLive,
} from './panels.js';
import { TONE, text } from './ui.js';

const TABLE = {
  [SCREEN.TITLE]: drawTitle,
  [SCREEN.HARBOR]: drawHarbor,
  [SCREEN.REEF]: drawReef,
  [SCREEN.WAIT]: drawWait,
  [SCREEN.BITE]: drawBite,
  [SCREEN.FIGHT]: drawFight,
  [SCREEN.CATCH]: drawCatch,
  [SCREEN.MARKET]: drawMarket,
  [SCREEN.JOURNAL]: drawJournal,
  [SCREEN.ORDERS]: drawOrders,
  [SCREEN.GEAR]: drawGear,
  [SCREEN.MAP]: drawMap,
  [SCREEN.DILEMMA]: drawDilemma,
  [SCREEN.DAY_END]: drawDayEnd,
  [SCREEN.BOSS]: drawBoss,
  [SCREEN.HELP]: drawHelp,
  [SCREEN.LIVE]: drawLive,
};

export function drawScreen(ctx, state, time, width, height) {
  const draw = TABLE[state.screen] ?? drawReef;
  draw(ctx, state, time, width, height);
  if (state.toast) {
    const s = Math.min(width / 1280, height / 720);
    const wide = Math.min(width * 0.7, 520 * s);
    const x = (width - wide) / 2;
    const y = height * 0.09;
    ctx.fillStyle = 'rgba(8,18,24,0.9)';
    ctx.beginPath();
    ctx.roundRect(x, y, wide, 30 * s, 6);
    ctx.fill();
    ctx.strokeStyle = 'rgba(240,200,140,0.4)';
    ctx.stroke();
    text(ctx, state.toast, width / 2, y + 19 * s, { align: 'center', size: 10.5 * s, color: TONE.gold });
  }
}

export { specStrip };
