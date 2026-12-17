const formatMessage = require('format-message');
const BlockType = require('../../extension-support/block-type');
const ArgumentType = require('../../extension-support/argument-type');
const Cast = require('../../util/cast');

// eslint-disable-next-line max-len
const iconURI = `data:image/svg+xml;base64,PHN2ZyB2ZXJzaW9uPSIxLjEiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyIgeG1sbnM6eGxpbms9Imh0dHA6Ly93d3cudzMub3JnLzE5OTkveGxpbmsiIHdpZHRoPSIyNTMuMTA4OSIgaGVpZ2h0PSIyNTkuMDA5ODUiIHZpZXdCb3g9IjAsMCwyNTMuMTA4OSwyNTkuMDA5ODUiPjxnIHRyYW5zZm9ybT0idHJhbnNsYXRlKC0xMTMuNDQ1NTUsLTUyLjQwOTQpIj48ZyBzdHJva2UtbWl0ZXJsaW1pdD0iMTAiPjxnPjxwYXRoIGQ9Ik0zNjEuNTU0NDUsOTcuOTgwMjRjMCw5LjQ1ODM2IC0zLjM4OTUxLDE4LjQwMDIzIC05LjU1NTIsMjUuNTM0MzVjLTUuNTIwMDYsNi43NDY3NSAtMTIuNTg5NjMsMTEuOTExNzIgLTIwLjY1OTksMTUuMjM2NjdjMC4xNjE0MSw3LjMyNzgxIDAuMzg3MzgsMTYuMjY5NjcgMC42Nzc5MSwyNi42NjQxOHYxNS41OTE3N2MwLjg3MTU5LDIwLjM2OTM3IDEuMjU4OTYsMjguNTA0MiAxLjQyMDM3LDMxLjczMjMxYzAuMTYxNDEsMS4yMjY2OCAwLjI1ODI1LDIuNDg1NjUgMC4yOTA1MywzLjc3Njg5YzAuMTkzNjksOS45MTAyOSAtMC4wOTY4NCwyNC4wODE3IC0wLjg3MTU5LDQzLjM1MzUxYy0wLjA2NDU2LDEuNDg0OTMgLTAuMjI1OTcsMi45Njk4NiAtMC40ODQyMiw0LjQyMjUxYy0xLjM4ODA4LDguMjk2MjQgLTUuMTY0OTcsMTYuMzY2NTEgLTExLjIzMzgyLDIzLjk1MjU2Yy04LjAzNzk5LDEwLjAwNzE0IC0xOS4xMTA0MSwxNi4zNjY1MiAtMzEuMjQ4MSwxNy44ODM3M2MtMS40ODQ5MywwLjE5MzY5IC0yLjk2OTg2LDAuMjkwNTMgLTQuNDU0NzksMC4yOTA1M2MtNy4wMDUsMCAtMTEuODQ3MTYsLTEuODA3NzQgLTE5Ljg1Mjg3LC00LjgwOTg4Yy05LjgxMzQ1LC0zLjY4MDA1IC0xNy40MzE3OSwtMTEuNDkyMDcgLTIwLjk1MDQzLC0yMS4yNDA5NmMtOC4wMDU3MSwzLjAwMjE0IC0xNi4zMDE5NSw0LjE5NjU1IC0yNC41OTgxOSwzLjUxODY0Yy0zLjkzODMsLTAuMTkzNjkgLTkuNzQ4ODksMC4wOTY4NCAtMTcuMTQxMjYsMC44MDcwMmMtMS4wOTc1NSwwLjEyOTEyIC00LjUxOTM1LDAuNjQ1NjIgLTEyLjIzNDUzLDIuMzU2NTJjLTAuMzg3MzcsMC4wOTY4NCAtMC43NzQ3NCwwLjE2MTQxIC0xLjE2MjEyLDAuMjI1OTdjLTcuOTQxMTUsMS41MTcyMSAtMTUuNjI0MDUsMi4wOTgyNyAtMjIuNTk2NzcsMS44MDc3NGMtMC41MTY0OSwtMC4wMzIyOCAtMS4wNjUyOCwtMC4wNjQ1NyAtMS41ODE3OCwtMC4xMjkxMmMtMjIuNDY3NjQsLTEuOTY5MTUgLTQ1LjE2MTI0LC0xNy4yMDU4MiAtNDUuMTYxMjQsLTQ2LjcxMDc0YzAsLTQuOTcxMjkgMC44MDcwMywtOS44NzgwMSAyLjM4ODgsLTE0LjY1NTYxYzEuMDAwNzEsLTIuOTM3NTggMi4zNTY1MiwtNS43MTM3NiA0LjA2NzQxLC04LjMyODUzYzQuMDY3NDEsLTYuMTk3OTcgMTIuMjk5MSwtMTUuNDMwMzYgMjYuNzYxMDMsLTIwLjAxNDI3di01LjU1MjM1YzAsLTIuNjE0NzcgMC4yOTA1MywtNS4yMjk1NCAwLjg3MTU5LC03Ljc0NzQ3bC0wLjUxNjUsLTguNjgzNjFjMCwtMC4yMjU5NyAtMC4wMzIyOCwtMC40NTE5MyAtMC4wMzIyOCwtMC43MTAxOGMtMC4xNjE0MSwtMy45MzgzIC0wLjQxOTY2LC03LjQ1Njk0IC0wLjgzOTMxLC0xMC40NTkwOGMtMC4xMjkxMiwtMC45MzYxNSAtMC4yMjU5NywtMS44NzIzMSAtMC4yNTgyNCwtMi44MDg0NmMtMC4xMjkxMiwtMS44NDAwMiAtMC4yMjU5NywtMy44NDE0NCAtMC4zNTUxLC02LjAzNjU2Yy0yMC4xNDM0LC01LjEwMDQxIC0zMy43OTgzLC0yMi42MjkwNSAtMzMuNzk4MywtNDUuMzU0OTRjMCwtMTAuNjUyNzYgNC4zNTc5NSwtMjAuNDMzOTMgMTIuOTEyNDQsLTI5LjAyMDdjNi42MTc2MywtNi42ODIxOSAxNC4wNzQ1NiwtMTAuODc4NzMgMjIuMTQ0ODMsLTEyLjU1NzM0YzUuODEwNiwtMS4yMjY2OCAxMi4zNjM2NSwtMS41MTcyMSAyMi45MTk1NywtMS4wMzI5OWMxLjA2NTI4LDAgMy4xOTU4MywtMC4wOTY4NCA3LjA2OTU2LC0wLjMyMjgxYzUuMzI2MzgsLTAuMzU1MDkgOS4wMzg3MSwtMC41MTY1IDExLjc1MDMyLC0wLjUxNjVjOS41MjI5MiwwIDE3LjM2NzIzLDMuNTgzMiAyMy4wMTY0Miw2Ljg3NTg3YzguMzkzMDgsLTkuODQ1NzQgMTkuNjkxNDYsLTE1Ljk0Njg1IDMyLjc2NTMsLTE3LjY1Nzc2YzAuOTM2MTUsLTAuMDk2ODUgMS44NDAwMiwtMC4xOTM2OSAyLjc3NjE3LC0wLjI1ODI1bDEwLjc0OTYxLC0wLjU0ODc4YzAuMzg3MzgsLTAuMDMyMjggMC43NzQ3NCwtMC4wMzIyOCAxLjE2MjEyLC0wLjAzMjI4YzguNjgzNjEsLTAuMTkzNjkgMjMuMDQ4NywtMS4xNjIxMiA0Mi43NDAxNiwtMi45Njk4NmMxMC43NDk2LC0xLjE2MjEyIDIxLjQ5OTIxLDEuNDIwMzcgMzEuNDA5NTEsNy41NTM3OGMxMy43ODQwMiw4LjQ4OTkzIDIxLjY5Mjg5LDIxLjgyMjAxIDIxLjY5Mjg5LDM2LjU3NDQ3eiIgZmlsbD0iIzYyMTY4MiIgc3Ryb2tlPSIjZmZmZmZmIiBzdHJva2Utd2lkdGg9IjEwIi8+PHBhdGggZD0iTTMyNC45MDU3MywxMDAuNTQ2NThjLTMuMDMxMiwzLjk3MzggLTcuMzgyNjksNi4yNDk2MiAtMTMuMDY0MTYsNi44MTQ1NGMtOS4yNzc1OCwwLjU2ODE1IC0xNC41NzgxNCwxLjA0MjY4IC0xNS45MDE2NiwxLjQxNzE0Yy0wLjE5MDQ2LDMuOTczOCAtMC4yODQwNywxMC4zMjAyNiAtMC4yODQwNywxOS4wMjY0N2MwLjA5MzYxLDguODk5OSAwLjM3NzY5LDIxLjc3MDM3IDAuODUyMjIsMzguNjE3ODdjMCwzLjU5NjExIDAsOC43MDYyMSAwLDE1LjMzMzUyYzEuMTM5NTIsMjYuODgwNDcgMS43MDQ0NCwzOC43MTE0OCAxLjcwNDQ0LDM1LjQ4OTgzYzAuMTg3MjMsOS4wODcxMyAtMC4wOTY4NCwyMi44MTMwNSAtMC44NTIyMiw0MS4xNzQ1M2MtMC4zODA5MiwyLjI3MjU5IC0xLjcwNDQ1LDQuODI2MDIgLTMuOTczODEsNy42NjY3NmMtMi4yNzI1OSwyLjg0MDczIC00LjkyNjA5LDQuNDQ1MTEgLTcuOTUwODMsNC44MjYwM2MtMC4zODA5MiwwIC0yLjg0MDczLC0wLjg1MjIyIC03LjM4MjY4LC0yLjU1MzQ0Yy0wLjU2ODE1LC0yLjQ1OTgyIC0xLjMyNjc2LC00LjU0NTE4IC0yLjI3MjU5LC02LjI0OTYyYy0zLjc4OTgsLTUuNjc4MjUgLTguODk5OSwtMTMuNzIyNjkgLTE1LjMzMDI5LC0yNC4xMzY1N2MtNC4xNjc0OSwtOC4xMzgwNyAtMTAuNjk3OTUsLTIwLjM0Njc3IC0xOS41OTEzOSwtMzYuNjMyNThjLTYuMjQ5NjIsLTguNzAyOTggLTE1LjYxNzU5LC0yMi43MTI5NyAtMjguMTEwMzcsLTQyLjAyMzUzYy0xLjMyNjc1LC0yLjY0NzA1IC0zLjU5OTM0LC02LjYyNDA4IC02LjgxNDU0LC0xMS45MjQ2M2gtMC41NjgxNGMtMC41NjgxNCw4LjMzMTc1IC0wLjQ3NDU0LDE2Ljc1MDY2IDAuMjg0MDcsMjUuMjY5NjRjMCwwLjM4MDkxIDAuMTQyMDMsMS4wNDI2OCAwLjQyNjExLDEuOTg4NTJjMC4yODQwOCwwLjk0OTA2IDAuNDI2MTEsMS43MDEyMSAwLjQyNjExLDIuMjY5MzZ2MTkuNTkxNGMwLDkuMDg3MTIgLTAuMzgwOTEsMTYuMjgyNTggLTEuMTM2MjksMjEuNTgzMTRjMC4xOTA0NiwyLjY1MDI4IDAuNjY4MjIsNi41MjcyMyAxLjQzMDA1LDExLjY0MDU2YzIuNjY5NjUsMS41MTcyMSA1LjkxMzg5LDIuMjY5MzYgOS43MzI3NSwyLjI2OTM2YzEuNTI2ODksMCAzLjYyMTkzLC0wLjE4NzIzIDYuMjk0ODEsLTAuNTY4MTRjMi42Njk2NSwtMC4zNzc2OSA0LjY3NDMxLC0wLjU2ODE1IDYuMDEwNzQsLTAuNTY4MTVjNS41MzI5OCwwIDkuNTM1ODQsMS45ODUyOSAxMi4wMjQ3MSw1Ljk2MjMyYzAuOTQyNjEsMy43ODk4IC0xLjA0MjY4LDYuODE0NTMgLTUuOTY1NTQsOS4wODcxMmMtNC4xNjQyNiwyLjA4NTM2IC04LjIzNDksMi45MzQzNSAtMTIuMjA4NzEsMi41NTM0NGMtNS42NzgyNSwtMC4zNzQ0NiAtMTMuNTM1NDYsLTAuMDc0MjQgLTIzLjU2ODQyLDAuOTAwNjRjLTMuNTk2MTEsMC40MDM1MSAtOC45OTM1MiwxLjQwNzQ1IC0xNi4xODU3NCwzLjAwODU5Yy01LjMwMzc5LDAuOTk3NDkgLTEwLjEyOTgxLDEuMzk0NTUgLTE0LjQ4MTMsMS4yMDQwOWMtOC41MTg5OCwtMC43NTUzOCAtMTIuNzc2ODUsLTQuNTQxOTUgLTEyLjc3Njg1LC0xMS4zNTk3MWMwLC0xLjEzNjI5IDAuMTg3MjIsLTIuMjcyNTkgMC41NjQ5MSwtMy40MDg4OWMyLjk5ODkyLC00LjU0MTk1IDguMzUxMTIsLTYuODE0NTMgMTYuMDQ2OTMsLTYuODE0NTNjMC45MzYxNSwwIDIuNDM3MjIsMCA0LjUwNjQ0LDBjMS44NzU1MywwIDMuMjgyOTgsMCA0LjIyNTU5LDBjMy43NTEwNywwIDYuMzc4NzUsLTAuNjU4NTQgNy44Nzk4MiwtMS45ODUyOWMwLC0xLjEzOTUyIDAsLTMuMDI3OTYgMCwtNS42ODE0N3YtMzAuNjYzODFjMC43NTUzOCwtMi4wODUzNiAxLjAzOTQ1LC01LjAxNjQ4IDAuODU1NDUsLTguODA2MjhjLTAuMTkzNjgsLTMuMjE1MTkgLTAuMzgwOTIsLTYuNDMwMzkgLTAuNTY4MTUsLTkuNjUyMDRjLTAuMTkzNjgsLTUuMTEwMSAtMC41NzEzOCwtOS43NDg4OSAtMS4xMzk1MiwtMTMuOTE2MzhjLTAuMzgwOTEsLTYuODExMzEgLTAuODUyMjIsLTE1LjkwMTY3IC0xLjQxNzE0LC0yNy4yNTQ5M2MwLDAuNTY4MTQgMC4wOTAzOSwtMS4yMjk5MSAwLjI4NDA4LC01LjM5NzM5YzAuMTg3MjMsLTIuNDU5ODIgLTAuNDI2MTEsLTQuMTYxMDMgLTEuODQzMjUsLTUuMTEwMWMtMS40MjAzNywtMC45NDU4NCAtMy42NDc3NiwtMS40MjAzNyAtNi42NzI1MSwtMS40MjAzN2MtMS41MTcyMSwwIC0zLjc4OTc5LDAuMTkzNjkgLTYuODE0NTQsMC41NzEzOGMtMy4wMjc5NiwwLjM4MDkyIC01LjMwMzc5LDAuNTY4MTUgLTYuODE0NTQsMC41NjgxNWMtNy4xOTU0NiwwIC0xMC43ODgzNCwtMy43ODY1NyAtMTAuNzg4MzQsLTExLjM1OTcyYzAsLTAuOTQ1ODQgMC44NDU3NywtMi4yNzI1OCAyLjU0MDUyLC0zLjk3MzhjMS42OTQ3NSwtMS43MDQ0NCAzLjExMTksLTIuNjQ3MDUgNC4yNDE3NCwtMi44NDA3NGMyLjQ0NjksLTAuNTY4MTUgNy40NDA3OSwtMC42NTg1MyAxNC45ODE2NiwtMC4yODQwN2MyLjI1OTY3LDAgNS42MDQsLTAuMTQyMDQgMTAuMDI5NzMsLTAuNDI2MTFjNC40Mjg5NywtMC4yODQwOCA3LjU4OTI5LC0wLjQyNjExIDkuNDc0NSwtMC40MjYxMWMxLjMxNzA3LDAgMy40ODMxNCwwLjk2MTk3IDYuNTAxNDIsMi44ODkxNmMzLjAxODI4LDEuOTI3MTggNS4wODc1LDMuODQ0NjcgNi4yMjA1Niw1Ljc2ODYzYzAuMTkwNDYsMCA1LjUzMjk3LDkuNTM5MDYgMTYuMDI0MzMsMjguNjA0MjdjNC4xNzA3Miw3Ljc1MzkyIDguOTYxMjMsMTUuNzUzMTcgMTQuMzcxNTQsMjMuOTc4NGM1LjQwMzg1LDguMjMxNjggMTEuNzExNTgsMTguMjA5NzYgMTguOTE5OTUsMjkuOTMxMDNjNC43Mzg4Niw4LjEzODA3IDExLjY2MzE1LDIwLjQzMDcxIDIwLjc3Mjg4LDM2Ljg4NzYxYzAuNzU1MzgsLTMuMjE1MTkgMS4xMzk1MiwtNi42MjQwOCAxLjEzOTUyLC0xMC4yMjAyYzAsLTAuOTQ1ODMgMC4xODcyMywtMy4xNjY3NyAwLjU2ODE1LC02LjY3MjVjMC4zODA5MiwtMy40OTkyNyAwLjU3MTM3LC02LjAwNzUyIDAuNTcxMzcsLTcuNTI0NzNjMCwtMS41MTM5OCAtMC4xOTA0NiwtMy45MjUzOCAtMC41NjgxNSwtNy4yNDA2NWMtMC4zODA5MiwtMy4zMDg4MSAtMC41NjgxNCwtNS4wNjE2NyAtMC41NjgxNCwtNS4yNTIxM3YtMTYuNDY5ODFjMCwtMS43MDQ0NCAtMC40NzEzMSwtMjQuOTg4OCAtMS40MDc0NiwtNjkuODUzMDZjLTAuNzUyMTUsLTAuMTg3MjMgLTEuNTk3OTEsLTAuMjg0MDggLTIuNTM3MjksLTAuMjg0MDhjLTEuNjg4MywwIC00LjIyNTYsMC4zODA5MiAtNy42MDIyLDEuMTM2M2MtMy4zODMwNiwwLjc1ODYxIC01LjcyNjY2LDEuMjM2MzcgLTcuMDQzNzMsMS40MjAzN2MtMi40NDM2OCwtMC4xODcyMyAtNS43Mjk4OSwtMC4yODQwOCAtOS44NjE4NywtMC4yODQwOGMtMC4xODcyMywtMC4xODcyMyAtMS40NTU4NywtMS4wODc4NyAtMy44MDI3MSwtMi42OTg3Yy0yLjM1MzI5LC0xLjYwNzYgLTMuNDI4MjYsLTIuOTgyNzcgLTMuMjQxMDMsLTQuMTE1ODRjMCwtMS4zMjAzIDAuNDcxMzEsLTMuMTI0ODEgMS40MjAzNywtNS4zOTQxN2MyLjY0NzA1LC0zLjIxODQyIDYuMTQ2MzIsLTUuMTEzMzMgMTAuNTA0MjcsLTUuNjgxNDdjMy41OTI4OSwtMC4xODcyMyA3LjE5NTQ1LC0wLjM3NzY4IDEwLjc5MTU3LC0wLjU2ODE1YzkuNjUyMDQsLTAuMTg3MjMgMjQuODg4NzIsLTEuMjI5OTEgNDUuNzEzMjUsLTMuMTI0ODFjMi44NDA3MywtMC4zNzQ0NiA1Ljg2NTQ4LDAuNDI2MTEgOS4wODcxMywyLjQxNDYyYzMuMjE1MTksMS45ODUyOSA0LjgyNjAyLDQuMTE1ODQgNC44MjYwMiw2LjM4ODQzYy0wLjAwMzIzLDAuOTY1MiAtMC4zODczNywxLjgxNzQzIC0xLjEzOTUyLDIuNTY5NTh6IiBmaWxsPSIjZmZmZmZmIiBzdHJva2U9Im5vbmUiIHN0cm9rZS13aWR0aD0iMSIvPjwvZz48L2c+PC9nPjwvc3ZnPg==')}`;

class TurboWarpBlocks {
    constructor (runtime) {
        this.runtime = runtime;
    }

    getInfo () {
        return {
            id: 'nbmod',
            name: 'NeublaMod',
            color1: '#9d00ae',
            color2: '#8e4585',
            color3: '#6f2da8',
            docsURI: 'https://docs.turbowarp.org/blocks',
            menuIconURI: iconURI,
            blockIconURI: iconURI,

            blocks: [
                {
                    opcode: 'getLastKeyPressed',
                    text: formatMessage({
                        id: 'tw.blocks.lastKeyPressed',
                        default: 'last key pressed',
                        description: 'Returns the last key pressed'
                    }),
                    blockType: BlockType.REPORTER
                },
                {
                    opcode: 'getAllKeysPressed',
                    text: 'get all keys pressed',
                    blockType: BlockType.REPORTER
                },
                {
                    opcode: 'getButtonIsDown',
                    text: formatMessage({
                        id: 'tw.blocks.buttonIsDown',
                        default: '[MOUSE_BUTTON] mouse button down?',
                        description: 'Returns whether a mouse button is down'
                    }),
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
                    opcode: 'pi',
                    text: formatMessage({
                        id: 'tw.blocks.pi',
                        default: 'π',
                        description: 'Returns pi'
                    }),
                    blockType: BlockType.REPORTER
                },
                {
                    opcode: 'e',
                    text: formatMessage({
                        id: 'tw.blocks.e',
                        default: 'e',
                        description: 'Returns e'
                    }),
                    blockType: BlockType.REPORTER
                },
                {
                    opcode: 't',
                    text: formatMessage({
                        id: 'tw.blocks.t',
                        default: 'τ',
                        description: 'Returns tau'
                    }),
                    blockType: BlockType.REPORTER
                }
            ],

            menus: {
                mouseButton: {
                    items: [
                        {
                            text: formatMessage({
                                id: 'tw.blocks.mouseButton.primary',
                                default: '(0) primary',
                                description: 'Primary mouse button'
                            }),
                            value: '0'
                        },
                        {
                            text: formatMessage({
                                id: 'tw.blocks.mouseButton.middle',
                                default: '(1) middle',
                                description: 'Middle mouse button'
                            }),
                            value: '1'
                        },
                        {
                            text: formatMessage({
                                id: 'tw.blocks.mouseButton.secondary',
                                default: '(2) secondary',
                                description: 'Secondary mouse button'
                            }),
                            value: '2'
                        }
                    ],
                    acceptReporters: true
                }
            }
        };
    }

    getAllKeysPressed (args, util) {
        return util.ioQuery('keyboard', 'getAllKeysPressed');
    }

    getLastKeyPressed (args, util) {
        return util.ioQuery('keyboard', 'getLastKeyPressed');
    }

    getButtonIsDown (args, util) {
        const button = Cast.toNumber(args.MOUSE_BUTTON);
        return util.ioQuery('mouse', 'getButtonIsDown', [button]);
    }

    pi () {
        return Math.PI;
    }

    e () {
        return Math.E;
    }

    t () {
        return Math.PI * 2;
    }
}

module.exports = TurboWarpBlocks;
