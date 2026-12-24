import ColorInput from './ColorInput/ColorInput';
import Divider from './Divider/Divider';
import GravityIcon from './GravityIcon/GravityIcon';
import MarkdownEditor from './MarkdownEditor/MarkdownEditor';
import Ratio from './Ratio/Ratio';
import Section from './Section/Section';
import SegmentedRadioGroup from './SegmentedRadioGroup/SegmentedRadioGroup';
import Select from './Select/Select';
import Switch from './Switch/Switch';
import Text from './Text/Text';
import TextArea from './TextArea/TextArea';
import TextInput from './TextInput/TextInput';
import TextListInput from './TextListInput/TextListInput';

export const componentMap = {
    section: Section,
    select: Select,
    aspectRatio: Ratio,
    gravityIcon: GravityIcon,
    textInput: TextInput,
    segmentedRadioGroup: SegmentedRadioGroup,
    colorInput: ColorInput,
    text: Text,
    divider: Divider,
    textArea: TextArea,
    markdownEditor: MarkdownEditor,
    switch: Switch,
    textListInput: TextListInput,
};
