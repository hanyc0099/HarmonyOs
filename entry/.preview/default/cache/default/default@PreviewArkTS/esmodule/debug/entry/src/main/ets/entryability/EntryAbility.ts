import type AbilityConstant from "@ohos:app.ability.AbilityConstant";
import UIAbility from "@ohos:app.ability.UIAbility";
import type Want from "@ohos:app.ability.Want";
import type window from "@ohos:window";
export default class EntryAbility extends UIAbility {
    onCreate(want: Want, launchParam: AbilityConstant.LaunchParam): void {
        console.info('[EntryAbility] onCreate');
    }
    onDestroy(): void {
        console.info('[EntryAbility] onDestroy');
    }
    onWindowStageCreate(windowStage: window.WindowStage): void {
        console.info('[EntryAbility] onWindowStageCreate');
        // 首次启动加载登录页面
        windowStage.loadContent('pages/LoginPage', (err) => {
            if (err.code) {
                console.error('[EntryAbility] Failed to load content');
                return;
            }
            console.info('[EntryAbility] load content succeed');
        });
    }
    onWindowStageDestroy(): void {
        console.info('[EntryAbility] onWindowStageDestroy');
    }
    onForeground(): void {
        console.info('[EntryAbility] onForeground');
    }
    onBackground(): void {
        console.info('[EntryAbility] onBackground');
    }
}
