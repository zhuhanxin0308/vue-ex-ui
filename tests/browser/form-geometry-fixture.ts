import { createApp, h, nextTick, ref } from 'vue';
import ExColorPicker from '../../src/components/color-picker/ExColorPicker.vue';
import ExForm from '../../src/components/form/ExForm.vue';
import ExFormItem from '../../src/components/form/ExFormItem.vue';
import ExInput from '../../src/components/input/ExInput.vue';
import ExRate from '../../src/components/rate/ExRate.vue';
import ExSlider from '../../src/components/slider/ExSlider.vue';
import '../../src/styles/index.scss';

const params = new URLSearchParams(location.search);
const scene = params.get('scene');
const range = params.get('range') === 'true';
const reverse = params.get('reverse') === 'true';
const direction = params.get('direction') === 'vertical' ? 'vertical' : 'horizontal';
const sliderValue = ref<number | [number, number]>(range ? [0, 25] : 0);
const rateValue = ref(0.5);
const colorValue = ref('#ff0000');
const inputAddonValue = ref('site');
const inputTextareaValue = ref('Line 1\nLine 2');
const inputFormattedValue = ref('1234567');
const inputLimitedFmtValue = ref('');
const formAriaModel = ref({ field: 'ok' });
const formatThousands = (value: string) => value.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
const parseThousands = (value: string) => value.replaceAll(',', '');
const confirmations = ref(0);
const SWATCH_COUNT = 64;
const predefine = Array.from(
  { length: SWATCH_COUNT },
  (_, index) =>
    `#${Math.round((index / (SWATCH_COUNT - 1)) * 0xffffff)
      .toString(16)
      .padStart(6, '0')}`
);
document.documentElement.dataset.theme = 'light';

createApp({
  setup: () => () =>
    h('main', { style: { padding: '64px', width: '528px' } }, [
      scene === 'slider'
        ? h('section', [
            h(ExSlider, {
              modelValue: sliderValue.value,
              'onUpdate:modelValue': value => {
                sliderValue.value = value;
              },
              range,
              reverse,
              direction,
              height: '240px',
              step: 25,
              showStops: true,
              showTooltip: false,
              marks: { 0: '0', 25: '25', 100: '100' },
            }),
            h(
              'div',
              { style: { marginTop: '48px' } },
              [0, 25, 100].map((value, index) =>
                h(
                  'button',
                  {
                    id: `set-value-${value}`,
                    onClick: () => {
                      const ranges: [number, number][] = [
                        [0, 25],
                        [25, 100],
                        [0, 100],
                      ];
                      sliderValue.value = range ? ranges[index]! : value;
                    },
                  },
                  String(value)
                )
              )
            ),
          ])
        : scene === 'input'
          ? h('section', { style: { display: 'grid', gap: '20px' } }, [
              h(ExInput, {
                id: 'input-textarea',
                type: 'textarea',
                modelValue: inputTextareaValue.value,
                'onUpdate:modelValue': value => {
                  inputTextareaValue.value = String(value);
                },
                clearable: true,
                maxlength: 100,
                showWordLimit: true,
              }),
              h(ExInput, {
                id: 'input-addon',
                modelValue: inputAddonValue.value,
                'onUpdate:modelValue': value => {
                  inputAddonValue.value = String(value);
                },
                prepend: 'https://',
                append: '.com',
              }),
              h(ExInput, {
                id: 'input-readonly',
                modelValue: '只读内容',
                readonly: true,
                variant: 'filled',
              }),
              h(ExInput, {
                id: 'input-formatter',
                modelValue: inputFormattedValue.value,
                'onUpdate:modelValue': value => {
                  inputFormattedValue.value = String(value);
                },
                formatter: formatThousands,
                parser: parseThousands,
              }),
              h(ExInput, {
                id: 'input-fmt-limit',
                modelValue: inputLimitedFmtValue.value,
                'onUpdate:modelValue': value => {
                  inputLimitedFmtValue.value = String(value);
                },
                maxlength: 5,
                showWordLimit: true,
                formatter: formatThousands,
                parser: parseThousands,
              }),
              h(ExInput, {
                id: 'input-error-only',
                modelValue: 'invalid',
                errorMessage: '仅错误文案触发错误态',
              }),
              h(ExInput, {
                id: 'input-prompt-icon',
                showPrompt: true,
                placeholder: '开启终端矢量图标',
              }),
              h(ExForm, { model: formAriaModel.value }, () =>
                h(ExFormItem, { label: '表单外层标签', prop: 'field' }, () =>
                  h(ExInput, {
                    id: 'input-explicit-aria',
                    modelValue: formAriaModel.value.field,
                    'aria-label': '显式输入无障碍名称',
                  })
                )
              ),
            ])
          : scene === 'rate'
            ? h('section', { id: 'rate-host', dir: params.get('dir') ?? 'ltr' }, [
                h(ExRate, {
                  modelValue: rateValue.value,
                  'onUpdate:modelValue': value => {
                    rateValue.value = value;
                  },
                  allowHalf: true,
                  showScore: true,
                }),
                h(ExRate, {
                  id: 'readonly-rate',
                  modelValue: 0.5,
                  allowHalf: true,
                  readonly: true,
                }),
              ])
            : h('section', [
                h(ExColorPicker, {
                  modelValue: colorValue.value,
                  'onUpdate:modelValue': value => {
                    colorValue.value = value;
                  },
                  predefine: params.get('long') === 'false' ? predefine.slice(0, 4) : predefine,
                  showAlpha: true,
                  onChange: () => {
                    confirmations.value += 1;
                  },
                }),
                h('output', { id: 'confirmations' }, String(confirmations.value)),
              ]),
    ]),
}).mount('#app');

void nextTick(() => {
  document.documentElement.dataset.ready = 'true';
});
