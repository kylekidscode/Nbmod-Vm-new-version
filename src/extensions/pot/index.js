const formatMessage = require('format-message');
const BlockType = require('../../extension-support/block-type');
const ArgumentType = require('../../extension-support/argument-type');
const Cast = require('../../util/cast');
const Clone = require('../../util/clone');
const Color = require('../../util/color');
const MathUtil = require('../../util/math-util');
const log = require('../../util/log');
const StageLayering = require('../../engine/stage-layering');

const Swal = require('sweetalert2');

// PotentiaMod icon
const iconURI = "https://potentiamod.github.io/images/logo.png";

/**
 * Class for TurboWarp blocks
 * @constructor
 */
class PotetentiaModExtraBlocks {
    constructor (runtime) {
        /**
         * The runtime instantiating this block package.
         * @type {Runtime}
         */
        this.runtime = runtime;
		this.starts = 0;
        runtime.on("PROJECT_START", () => {
        this.starts++;
      });
    }

    /**
     * @returns {object} metadata for this extension and its blocks.
     */
    getInfo () {
        return {
            id: 'potentia',
            name: 'PotentiaMod',
            color1: '#4800cc',
            color2: '#37009d',
            color3: '#5600f5',
            menuIconURI: iconURI,
            blockIconURI: iconURI,
            blocks: [
			    {
                    opcode: 'getLastKeyPressed',
                    text: 'last key pressed',
                    blockType: BlockType.REPORTER
                },
                {
                    opcode: 'getButtonIsDown',
                    text: '[MOUSE_BUTTON] mouse button down?',
                    blockType: BlockType.BOOLEAN,
                    arguments: {
                        MOUSE_BUTTON: {
                            type: ArgumentType.NUMBER,
                            menu: 'mouseButton',
                            defaultValue: '0'
                        }
                    }
                },
				{
                    opcode: 'getAllKeysPressed',
                    text: 'Get All Keys Pressed',
                    blockType: BlockType.REPORTER
                },
				//originally from MistWarp
			   {
                opcode: "timesStarted",
                blockType: BlockType.REPORTER,
                text: "Times a green flag is clicked",
               },
			   {
            opcode: "spriteCount",
            blockType: BlockType.REPORTER,
            text: "Number of sprites",
          },
		  {
                    opcode: 'getSaveFileType',
                    text: 'Get save file type',
                    blockType: BlockType.REPORTER
                },
				{
                    opcode: 'displayCursor',
                    text: formatMessage({
                        id: 'pot.blocks.displayCursor',
                        default: 'Display Cursor: [DISPLAY]',
                        description: 'Block that displays types of cursor.'
                    }),
                    blockType: BlockType.COMMAND,
                    arguments: {
                        DISPLAY: {
                            type: ArgumentType.STRING,
                            menu: 'cursor',
                            defaultValue: 'default'
                        }
                    }
                },
				//stolen from CattyMod
               {
                    opcode: 'getColorTheme',
                    text: formatMessage({
                        id: 'tw.blocks.getColorTheme',
                        default: 'Get Accent Theme',
                        description: 'Block that returns the current color theme'
                    }),
                    blockType: BlockType.REPORTER
                },
                {
                    opcode: 'getGUITheme',
                    text: formatMessage({
                        id: 'tw.blocks.getGUITheme',
                        default: 'Get GUI Theme',
                        description: 'Block that returns the current GUI theme'
                    }),
                    blockType: BlockType.REPORTER
                },
				{
                    opcode: 'getBlockTheme',
                    text: formatMessage({
                        id: 'tw.blocks.getBlockTheme',
                        default: 'Get Block Theme',
                        description: 'Block that returns the current block theme'
                    }),
                    blockType: BlockType.REPORTER
                }
            ],

            menus: {
				mouseButton: {
                    items: [
                        {
                            text: '(0) primary',
                            value: '0'
                        },
                        {
                            text: '(1) middle',
                            value: '1'
                        },
                        {
                            text: '(2) secondary',
                            value: '2'
                        }
                    ],
                    acceptReporters: true
                },
                cursor: {
                    items: [
                        {
                            text: 'default',
                            value: 'default'
                        },
						{
                            text: 'pointer',
                            value: 'pointer'
                        },
						{
                            text: 'wait',
                            value: 'wait'
                        },
						{
                            text: 'crosshair',
                            value: 'crosshair'
                        },
						{
                            text: 'move',
                            value: 'move'
                        },
						{
                            text: 'not-allowed',
                            value: 'not-allowed'
                        },
                        {
                            text: 'none',
                            value: 'none'
                        }
                    ],
                    acceptReporters: true
                }
            }
        };
    }
	
	getLastKeyPressed (args, util) {
        return util.ioQuery('keyboard', 'getLastKeyPressed');
    }

    getButtonIsDown (args, util) {
        const button = Cast.toNumber(args.MOUSE_BUTTON);
        return util.ioQuery('mouse', 'getButtonIsDown', [button]);
    }
	
	getAllKeysPressed (args, util) {
        return util.ioQuery('keyboard', 'getAllKeysPressed');
    }
	
  displayCursor(args, util) {
  document.body.style.cursor = args.DISPLAY;
}

getSaveFileType () {
        const storedType = localStorage.getItem('potentiamod:saveFileType');
		const VALID_PROJECT_FILE_TYPES = ["pot", "cmp", "mwp", "tbp", "rj", "dbp", "torch", "pmp", "cw", "dino", "ich", "bm", "arkide",
	                                    "zinc", "falcon", "coffee", "snail", "electra", "gaia", "sbx", "sb3", "zip"];

        // If tw:theme does not exist, default to Pot.
        if (storedType === null) {
            return 'Custom Project';
        }
		
        const saveType = storedType.toLowerCase();

        if (saveType.includes('pot')) return 'PotentiaMod';
        if (saveType.includes('cmp')) return 'CattyMod';
        if (saveType.includes('mwp')) return 'MistWarp';
        if (saveType.includes('rj')) return 'RemixWarp';
        if (saveType.includes('tbp')) return 'ThunderBlocks';
        if (saveType.includes('dbp')) return 'DashBlocks';
        if (saveType.includes('torch')) return 'CodeTorch';
        if (saveType.includes('pmp')) return 'PenguinMod';
        if (saveType.includes('coffee')) return 'Espresso';
        if (saveType.includes('arkide')) return 'Ark IDE';
        if (saveType.includes('dino')) return 'DinosaurMod';
        if (saveType.includes('snail')) return 'Snail IDE';
        if (saveType.includes('electra')) return 'ElectraMod';
        if (saveType.includes('gaia')) return 'GaiaMod';
        if (saveType.includes('cw')) return 'Cattiest World';
        if (saveType.includes('ich')) return 'Itch';
        if (saveType.includes('bm')) return 'BananaMod';
        if (saveType.includes('falcon')) return 'FalconMod';
        if (saveType.includes('zinc')) return 'Zinc Coding';
        if (saveType.includes('sbx')) return 'ScratchX';
        if (saveType.includes('sb3')) return 'Scratch';
        if (saveType.includes('zip')) return 'Generic ZIP';


        // Unknown or missing color = PotentiaMod.
        return 'Custom Project';
    }

timesStarted() {
      return this.starts;
    }
	
	spriteCount() {
      return Scratch.vm.runtime.targets.filter(target => target.isOriginal && !target.isStage).length;
    }
	
	getColorTheme () {
        const storedTheme = localStorage.getItem('tw:theme');

        // If tw:theme does not exist, default to Custom.
        if (storedTheme === null) {
            return 'Indigo';
        }
		
        const theme = storedTheme.toLowerCase();

        if (theme.includes('magenta')) return 'Magenta';
        if (theme.includes('pink')) return 'Pink';
        if (theme.includes('orange')) return 'Orange';
        if (theme.includes('yellow')) return 'Yellow';
        if (theme.includes('green')) return 'Green';
        if (theme.includes('red')) return 'Red';
        if (theme.includes('purple')) return 'Purple';
        if (theme.includes('blue')) return 'Blue';
        if (theme.includes('thunderblocks')) return 'Electric Blue';
        if (theme.includes('cyan')) return 'Cyan';
        if (theme.includes('lime')) return 'Lime';
        if (theme.includes('fuchsia')) return 'Fuchsia';
        if (theme.includes('serene')) return 'Serene Blue';
        if (theme.includes('corrupted')) return 'Corrupted Blue';
        if (theme.includes('gaia')) return 'Gaia Blue';
        if (theme.includes('rotur')) return 'Rotur';
        if (theme.includes('astraeditor')) return 'Astra Editor';
        if (theme.includes('ztengine')) return '02Engine';
        if (theme.includes('miku')) return 'Miku Green';
        if (theme.includes('ty')) return 'Tianyi Blue';
        if (theme.includes('cyexp')) return 'CE Pink';
        if (theme.includes('oubi')) return 'Oubi';
        if (theme.includes('cottoncandy')) return 'Cotton Candy';
        if (theme.includes('omnimax')) return 'OmniMax Blue';
        if (theme.includes('hfse')) return 'Hot Fuse';
        if (theme.includes('nitro')) return 'Nitro Fire';
        if (theme.includes('ace')) return 'Asexual';
        if (theme.includes('aurora')) return 'Aurora';
        if (theme.includes('bi')) return 'Bisexual';
        if (theme.includes('cherry')) return 'Cherry';
        if (theme.includes('coral')) return 'Coral';
        if (theme.includes('cosmic')) return 'Cosmic';
        if (theme.includes('fire')) return 'Fire';
        if (theme.includes('forest')) return 'Forest';
        if (theme.includes('gay')) return 'Gay';
        if (theme.includes('honey')) return 'Honey';
        if (theme.includes('lavender')) return 'Lavender';
        if (theme.includes('lesbian')) return 'Lesbian';
        if (theme.includes('matrix')) return 'Matrix';
        if (theme.includes('mint')) return 'Mint';
        if (theme.includes('nebula')) return 'Nebula';
        if (theme.includes('nonbinary')) return 'Nonbinary';
        if (theme.includes('ocean')) return 'Ocean';
        if (theme.includes('pan')) return 'Pansexual';
        if (theme.includes('sky')) return 'Sky';
        if (theme.includes('sunset')) return 'Sunset';
        if (theme.includes('trans')) return 'Trans';
        if (theme.includes('vaporwave')) return 'Vaporwave';
        if (theme.includes('rainbow')) return 'Rainbow';
        if (theme.includes('custom')) return 'Custom';

        // Unknown or missing color = Custom.
        return 'Indigo';
    }

    getGUITheme () {
        const storedTheme = localStorage.getItem('tw:theme');

        // If tw:theme does not exist, use the system theme.
        if (storedTheme === null) {
            return window.matchMedia('(prefers-color-scheme: dark)').matches ?
                'Dark' :
                'Light';
        }

        const theme = storedTheme.toLowerCase();
		
        if (theme.includes('high-contrast')) return 'High Contrast';
        if (theme.includes('catty-midnight')) return 'Catty Midnight';
        if (theme.includes('midnight')) return 'Midnight';
        if (theme.includes('genesis-black')) return 'Genesis Dark';
        if (theme.includes('pot-black')) return 'PotentiaMod Dark';
        if (theme.includes('dark')) return 'Dark';
        if (theme.includes('genesis-white')) return 'Genesis Light';
        if (theme.includes('pot-white')) return 'PotentiaMod Light';
        if (theme.includes('light')) return 'Light';
        if (theme.includes('custom')) return 'Custom';

        // If no GUI theme is specified, default to Light.
        return window.matchMedia('(prefers-color-scheme: dark)').matches ?
                'Dark' :
                'Light';
    }
	
	
  
	getBlockTheme () {
        const storedTheme = localStorage.getItem('tw:theme');

      // If tw:theme does not exist, default to Original.
        if (storedTheme === null) {
            return 'Original';
        }

        const theme = storedTheme.toLowerCase();
		
        if (theme.includes('highcontrasted')) return 'High-Contrast';
        if (theme.includes('blackbeta')) return 'Dark (Beta)';
        if (theme.includes('three')) return 'Original';

        // If no Block theme is specified, default to Original.
        return 'Original';
    }
	
}

module.exports = PotetentiaModExtraBlocks;
